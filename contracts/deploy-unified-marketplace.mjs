// Deploy the unified PLUCO marketplace to Base while reusing the existing collection registry.
// Required: PRIVATE_KEY. Optional: MARKETPLACE_OWNER, MARKETPLACE_REGISTRY, TREASURY, PROTOCOL_FEE_BPS, RPC_URL.
// This script does not deploy or replace collections, the registry, or existing marketplace contracts.
import fs from "node:fs";
import path from "node:path";
import { JsonRpcProvider, Wallet, ContractFactory, getAddress } from "ethers";

const root = path.dirname(new URL(import.meta.url).pathname);
const chainId = 8453n;
const rpcUrl = process.env.RPC_URL || "https://mainnet.base.org";
const privateKey = process.env.PRIVATE_KEY;
if (!privateKey) throw new Error("Set PRIVATE_KEY in the deployment environment; never commit it.");

const provider = new JsonRpcProvider(rpcUrl, Number(chainId));
const network = await provider.getNetwork();
if (network.chainId !== chainId) throw new Error(`Refusing deployment: expected Base chain 8453, received ${network.chainId}.`);

const wallet = new Wallet(privateKey, provider);
const owner = getAddress(process.env.MARKETPLACE_OWNER || wallet.address);
const registry = getAddress(process.env.MARKETPLACE_REGISTRY || "0x9218b355bb2e69a0f53e072c697e74e1ad63f9ff");
const treasury = getAddress(process.env.TREASURY || "0xcaEC37D3AdcE9a141BF5d78895cb3074Fae77AD9");
const feeBps = Number(process.env.PROTOCOL_FEE_BPS || 250);
if (!Number.isInteger(feeBps) || feeBps < 0 || feeBps > 500) throw new Error("PROTOCOL_FEE_BPS must be an integer from 0 to 500.");

const registryCode = await provider.getCode(registry);
if (registryCode === "0x") throw new Error(`No registry contract code exists at ${registry}.`);
const registryView = new (await import("ethers")).Contract(registry, [
  "function isActive(address) view returns(bool)"
], provider);
// The existing configured collection must still be active in the reused registry.
const originals = "0x1f49c091da217f73493a5b517f490865dbabe15d";
if (!(await registryView.isActive(originals))) {
  throw new Error("The configured PLUCO Originals collection is not active in the registry; refusing deployment.");
}

const artifactPath = path.join(root, "artifacts", "VectolithMarketplaceV2.json");
if (!fs.existsSync(artifactPath)) throw new Error("Compile first: missing artifacts/VectolithMarketplaceV2.json.");
const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
const balance = await provider.getBalance(wallet.address);
console.log("Base chain:", network.chainId.toString());
console.log("Deployer:", wallet.address);
console.log("Deployer balance (wei):", balance.toString());
console.log("Owner:", owner);
console.log("Existing registry:", registry);
console.log("Treasury:", treasury);
console.log("Fee (bps):", feeBps);

const factory = new ContractFactory(artifact.abi, artifact.bytecode, wallet);
const contract = await factory.deploy(owner, registry, treasury, feeBps);
const deploymentTx = contract.deploymentTransaction();
if (!deploymentTx) throw new Error("Deployment transaction was not created.");
console.log("Deployment transaction:", deploymentTx.hash);
const receipt = await deploymentTx.wait();
if (!receipt || receipt.status !== 1) throw new Error("Unified marketplace deployment did not confirm successfully.");

const address = await contract.getAddress();
const code = await provider.getCode(address);
if (code === "0x") throw new Error("Deployment receipt succeeded but no runtime bytecode exists at the new address.");

const checks = await Promise.all([
  contract.owner(),
  contract.registry(),
  contract.treasury(),
  contract.feeBps(),
]);
if (String(checks[0]).toLowerCase() !== owner.toLowerCase()) throw new Error("Post-deployment owner check failed.");
if (String(checks[1]).toLowerCase() !== registry.toLowerCase()) throw new Error("Post-deployment registry check failed.");
if (String(checks[2]).toLowerCase() !== treasury.toLowerCase()) throw new Error("Post-deployment treasury check failed.");
if (Number(checks[3]) !== feeBps) throw new Error("Post-deployment fee check failed.");

const record = {
  chainId: Number(chainId),
  address,
  deploymentTransaction: deploymentTx.hash,
  deploymentBlock: receipt.blockNumber,
  deployer: wallet.address,
  owner,
  registry,
  treasury,
  feeBps,
  verifiedRuntimeCode: true,
  frontendEnabled: false
};
const output = path.join(root, "art", "deployments", "unified-marketplace-base.json");
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(record, null, 2) + "\n");

console.log("Unified marketplace deployed and constructor state verified:");
console.log(JSON.stringify(record, null, 2));
console.log("Do not enable marketplaceOffersEnabled until source verification, independent security review, and frontend smoke tests are complete.");
