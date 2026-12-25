/**
 * Portfolio valuation for the embedded wallet: ETH balance, any ERC-20 balances, and their
 * USD value using the Chainlink ETH/USD feed on Base and Uniswap quotes for each token.
 */

import { Contract, type JsonRpcProvider } from "ethers";
import { baseProvider, readEthBalance, readToken, type TokenBalance } from "./assets";
import { quoteBest, WETH_BASE } from "./swap";

export const ETH_USD_FEED_BASE = "0x71041dddad3595F9CEd3DcCFBe3D1F4b0a16Bb70";

const FEED_ABI = ["function latestRoundData() view returns (uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound)"];

export type Holding = TokenBalance & { usd: number | null };

export type Portfolio = {
  owner: string;
  eth: bigint;
  ethUsd: number;
  ethValueUsd: number;
  tokens: Holding[];
  totalUsd: number;
};

/** ETH price in USD from the Chainlink feed on Base (8 decimals). */
export async function readEthUsd(provider: JsonRpcProvider = baseProvider()): Promise<number> {
  const feed = new Contract(ETH_USD_FEED_BASE, FEED_ABI, provider);
  const round = await feed.latestRoundData();
  return Number(round[1]) / 1e8;
}

/** USD value of a token amount, by quoting it to WETH on Uniswap and pricing WETH with the feed. */
export async function tokenUsdValue(token: TokenBalance, ethUsd: number, provider: JsonRpcProvider = baseProvider()): Promise<number | null> {
  try {
    const quote = await quoteBest(token.address, WETH_BASE, token.raw, provider);
    if (!quote) return null;
    return (Number(quote.amountOut) / 1e18) * ethUsd;
  } catch {
    return null;
  }
}

export async function readPortfolio(owner: string, tokenAddresses: string[], provider: JsonRpcProvider = baseProvider()): Promise<Portfolio> {
  const [eth, ethUsd] = await Promise.all([readEthBalance(owner, provider), readEthUsd(provider)]);
  const ethValueUsd = (Number(eth) / 1e18) * ethUsd;

  const tokens: Holding[] = [];
  for (const address of tokenAddresses) {
    try {
      const token = await readToken(address, owner, provider);
      tokens.push({ ...token, usd: await tokenUsdValue(token, ethUsd, provider) });
    } catch {
      // Not an ERC-20 on this chain; skip it.
    }
  }

  const totalUsd = ethValueUsd + tokens.reduce((sum, token) => sum + (token.usd ?? 0), 0);
  return { owner, eth, ethUsd, ethValueUsd, tokens, totalUsd };
}
