import type { Interface } from "ethers";

type ReceiptLog = {
  address?: string;
  topics?: string[];
  data?: string;
};

type MintReceipt = {
  status?: string;
  logs?: ReceiptLog[];
};

type RpcProvider = {
  request(args: { method: string; params?: readonly unknown[] | object }): Promise<unknown>;
};

export async function verifyMintReceipt({
  receipt,
  contractInterface,
  contract,
  recipient,
  metadataUri,
  provider,
}: {
  receipt: MintReceipt;
  contractInterface: Interface;
  contract: string;
  recipient: string;
  metadataUri: string;
  provider: RpcProvider;
}): Promise<string> {
  if (receipt.status !== "0x1") {
    throw new Error("The mint transaction did not succeed.");
  }

  const expectedContract = contract.toLowerCase();
  const expectedRecipient = recipient.toLowerCase();
  const mintEvents: Array<{ tokenId: bigint; uri: string }> = [];
  const transferEvents: Array<{ tokenId: bigint; from: string; to: string }> = [];

  for (const log of receipt.logs ?? []) {
    if (log.address?.toLowerCase() !== expectedContract || !log.topics || !log.data) continue;
    try {
      const parsed = contractInterface.parseLog({ topics: log.topics, data: log.data });
      if (!parsed) continue;
      if (parsed.name === "ArtMinted") {
        mintEvents.push({ tokenId: BigInt(parsed.args.tokenId), uri: String(parsed.args.uri) });
      }
      if (parsed.name === "Transfer") {
        transferEvents.push({
          tokenId: BigInt(parsed.args.tokenId),
          from: String(parsed.args.from).toLowerCase(),
          to: String(parsed.args.to).toLowerCase(),
        });
      }
    } catch {
      // Ignore unrelated logs emitted by other contracts or interfaces.
    }
  }

  const mint = mintEvents.find((event) => event.uri === metadataUri);
  if (!mint) {
    throw new Error("The confirmed receipt does not contain the expected PLUCO artwork mint event.");
  }
  const transfer = transferEvents.find((event) =>
    event.tokenId === mint.tokenId &&
    event.from === "0x0000000000000000000000000000000000000000" &&
    event.to === expectedRecipient
  );
  if (!transfer || mintEvents.filter((event) => event.tokenId === mint.tokenId).length !== 1) {
    throw new Error("The confirmed receipt does not prove that the expected artwork token was minted to this wallet.");
  }

  const tokenId = mint.tokenId.toString();
  const [ownerResult, uriResult] = await Promise.all([
    provider.request({
      method: "eth_call",
      params: [{
        to: contract,
        data: contractInterface.encodeFunctionData("ownerOf", [tokenId]),
      }, "latest"],
    }),
    provider.request({
      method: "eth_call",
      params: [{
        to: contract,
        data: contractInterface.encodeFunctionData("tokenURI", [tokenId]),
      }, "latest"],
    }),
  ]);
  const [owner] = contractInterface.decodeFunctionResult("ownerOf", String(ownerResult));
  const [storedUri] = contractInterface.decodeFunctionResult("tokenURI", String(uriResult));

  if (String(owner).toLowerCase() !== expectedRecipient) {
    throw new Error("The minted token owner does not match the connected wallet.");
  }
  if (String(storedUri) !== metadataUri) {
    throw new Error("The minted token metadata URI does not match the uploaded artwork.");
  }

  return tokenId;
}
