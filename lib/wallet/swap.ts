/**
 * Token swaps on Base through Uniswap V3 (SwapRouter02 + QuoterV2).
 *
 * Quote first, then swap with the quoted minimum out. Works for any ERC-20 pair that has a
 * pool; ETH is wrapped as WETH for the router.
 */

import { Contract, type HDNodeWallet, type JsonRpcProvider } from "ethers";
import { baseProvider } from "./assets";

export const WETH_BASE = "0x4200000000000000000000000000000000000006";
export const SWAP_ROUTER_02_BASE = "0x2626664c2603336E57B271c5C0b26F421741e481";
export const QUOTER_V2_BASE = "0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a";

/** Fee tiers Uniswap V3 pools use on Base, in hundredths of a bip. */
export const FEE_TIERS = [100, 500, 3000, 10000] as const;

const QUOTER_ABI = [
  "function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)",
];

const ROUTER_ABI = [
  "function exactInputSingle((address tokenIn, address tokenOut, uint24 fee, address recipient, uint256 amountIn, uint256 amountOutMinimum, uint160 sqrtPriceLimitX96)) payable returns (uint256 amountOut)",
];

export type Quote = {
  tokenIn: string;
  tokenOut: string;
  fee: number;
  amountIn: bigint;
  amountOut: bigint;
};

/** Best quote across the fee tiers for one exact-in trade. */
export async function quoteBest(tokenIn: string, tokenOut: string, amountIn: bigint, provider: JsonRpcProvider = baseProvider()): Promise<Quote | null> {
  const quoter = new Contract(QUOTER_V2_BASE, QUOTER_ABI, provider);
  let best: Quote | null = null;

  for (const fee of FEE_TIERS) {
    try {
      const result = await quoter.quoteExactInputSingle.staticCall({
        tokenIn,
        tokenOut,
        amountIn,
        fee,
        sqrtPriceLimitX96: 0n,
      });
      const amountOut = BigInt(result[0]);
      if (!best || amountOut > best.amountOut) best = { tokenIn, tokenOut, fee, amountIn, amountOut };
    } catch {
      // No pool at this fee tier.
    }
  }
  return best;
}

/** Execute the swap at the quoted fee tier, with slippage in basis points. */
export async function swap(wallet: HDNodeWallet, quote: Quote, slippageBps = 50) {
  const minOut = (quote.amountOut * BigInt(10_000 - slippageBps)) / 10_000n;
  const router = new Contract(SWAP_ROUTER_02_BASE, ROUTER_ABI, wallet);
  return router.exactInputSingle({
    tokenIn: quote.tokenIn,
    tokenOut: quote.tokenOut,
    fee: quote.fee,
    recipient: await wallet.getAddress(),
    amountIn: quote.amountIn,
    amountOutMinimum: minOut,
    sqrtPriceLimitX96: 0n,
  });
}
