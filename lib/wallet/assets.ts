/**
 * Balance and transfer helpers for the embedded wallet.
 *
 * Works for any token on the chain: native ETH, any ERC-20 by contract address, and any
 * ERC-721 collection (enumerable ones list their token ids; others just report the count).
 */

import { Contract, JsonRpcProvider, formatUnits, parseUnits, type HDNodeWallet } from "ethers";

const RPC_URL = process.env.NEXT_PUBLIC_BASE_RPC_URL || "https://base-rpc.publicnode.com";

const ERC20_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
];

const ERC721_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function balanceOf(address) view returns (uint256)",
  "function tokenOfOwnerByIndex(address, uint256) view returns (uint256)",
  "function tokenURI(uint256) view returns (string)",
  "function safeTransferFrom(address from, address to, uint256 tokenId)",
];

export type TokenBalance = {
  address: string;
  name: string;
  symbol: string;
  decimals: number;
  raw: bigint;
  formatted: string;
};

export type NftHolding = {
  collection: string;
  name: string;
  symbol: string;
  count: number;
  tokenIds: number[] | null;
};

export function baseProvider(): JsonRpcProvider {
  return new JsonRpcProvider(RPC_URL, 8453);
}

export async function readEthBalance(owner: string, provider = baseProvider()): Promise<bigint> {
  return provider.getBalance(owner);
}

/** Read one ERC-20 by contract address. Throws if the address is not an ERC-20. */
export async function readToken(address: string, owner: string, provider = baseProvider()): Promise<TokenBalance> {
  const token = new Contract(address, ERC20_ABI, provider);
  const [name, symbol, decimals, raw] = await Promise.all([
    token.name() as Promise<string>,
    token.symbol() as Promise<string>,
    token.decimals() as Promise<bigint>,
    token.balanceOf(owner) as Promise<bigint>,
  ]);
  const dec = Number(decimals);
  return { address, name, symbol, decimals: dec, raw, formatted: formatUnits(raw, dec) };
}

/** Read the holdings of an ERC-721 collection for an owner. */
export async function readNfts(collection: string, owner: string, provider = baseProvider(), maxIds = 50): Promise<NftHolding> {
  const nft = new Contract(collection, ERC721_ABI, provider);
  const [name, symbol, rawCount] = await Promise.all([
    nft.name() as Promise<string>,
    nft.symbol() as Promise<string>,
    nft.balanceOf(owner) as Promise<bigint>,
  ]);
  const count = Number(rawCount);
  let tokenIds: number[] | null = null;
  try {
    const ids: number[] = [];
    for (let i = 0; i < Math.min(count, maxIds); i += 1) {
      ids.push(Number(await (nft.tokenOfOwnerByIndex(owner, i) as Promise<bigint>)));
    }
    tokenIds = ids;
  } catch {
    // Collection is not enumerable; the count is still right.
    tokenIds = null;
  }
  return { collection, name, symbol, count, tokenIds };
}

/** Send any ERC-20 held by this wallet. */
export async function sendToken(wallet: HDNodeWallet, tokenAddress: string, to: string, amount: string, decimals: number) {
  const token = new Contract(tokenAddress, ERC20_ABI, wallet);
  return token.transfer(to, parseUnits(amount, decimals));
}

/** Send ETH. */
export async function sendEth(wallet: HDNodeWallet, to: string, amount: string) {
  return wallet.sendTransaction({ to, value: parseUnits(amount, 18) });
}

/** Send an ERC-721 token the wallet owns. */
export async function sendNft(wallet: HDNodeWallet, collection: string, to: string, tokenId: number) {
  const nft = new Contract(collection, ERC721_ABI, wallet);
  return nft.safeTransferFrom(await wallet.getAddress(), to, tokenId);
}
