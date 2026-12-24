// Deploy the USDC-settled PLUCO marketplace to Base mainnet.
// Requires PRIVATE_KEY and a funded Base account for gas. This script never runs from CI.
import fs from "node:fs";
import path from "node:path";
import { JsonRpcProvider, Wallet, ContractFactory, Contract, getAddress } from "ethers";

const root = path.dirname(new URL(import.meta.url).pathname);
const chainId = 8453n;
const rpcUrl = process.env.RPC_URL || "https://mainnet.base.org";
const privateKey = process.env.PRIVATE_KEY;
if (!privateKey) throw new Error("Set PRIVATE_KEY in the deployment environment; never commit it.");

const USDC = getAddress("0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913");
const provider = new JsonRpcProvider(rpcUrl, Number(chainId));
const network = await provider.getNetwork();
if (network.chainId !== chainId) throw new Error(`Refusing deployment: expected Base chain 8453, received ${network.chainId}.`);

const wallet = new Wallet(privateKey, provider);
const owner = getAddress(process.env.MARKETPLACE_OWNER || wallet.address);
const registry = getAddress(process.env.MARKETPLACE_REGISTRY || "0x9218b355bb2e69a0f53e072c697e74e1ad63f9ff");
const treasury = getAddress(process.env.TREASURY || "0xcaEC37D3AdcE9a141BF5d78895cb3074Fae77AD9");
const feeBps = Number(process.env.PROTOCOL_FEE_BPS || 250);
if (!Number.isInteger(feeBps) || feeBps < 0 || feeBps > 500) throw new Error("PROTOCOL_FEE_BPS must be an integer from 0 to 500.");

const [registryCode, usdcCode] = await Promise.all([provider.getCode(registry), provider.getCode(USDC)]);
if (registryCode === "0x") throw new Error(`No registry contract code exists at ${registry}.`);
if (usdcCode === "0x") throw new Error("Canonical Base USDC contract code is missing.");
const token = new Contract(USDC, ["function decimals() view returns(uint8)", "function symbol() view returns(string)"], provider);
const [decimals, symbol] = await Promise.all([token.decimals(), token.symbol()]);
if (Number(decimals) !== 6 || symbol !== "USDC") throw new Error("Configured settlement token is not canonical 6-decimal USDC.");

const registryView = new Contract(registry, ["function isActive(address) view returns(bool)"], provider);
const originals = "0x1f49c091da217f73493a5b517f490865dbabe15d";
if (!(await registryView.isActive(originals))) throw new Error("PLUCO Originals is not active in the existing registry; refusing deployment.");

const artifactPath = path.join(root, "artifacts", "PLUCOUSDCMarketplace.json");
if (!fs.existsSync(artifactPath)) throw new Error("Compile first: missing artifacts/PLUCOUSDCMarketplace.json.");
const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
const balance = await provider.getBalance(wallet.address);
console.log("Base chain:", network.chainId.toString());
console.log("Deployer:", wallet.address);
console.log("Deployer balance (wei):", balance.toString());
console.log("Settlement token:", USDC, symbol, Number(decimals), "decimals");
console.log("Owner:", owner);
console.log("Registry:", registry);
console.log("Treasury:", treasury);
console.log("Fee (bps):", feeBps);

const factory = new ContractFactory(artifact.abi, artifact.bytecode, wallet);
const contract = await factory.deploy(owner, registry, treasury, feeBps, USDC);
const deploymentTx = contract.deploymentTransaction();
if (!deploymentTx) throw new Error("Deployment transaction was not created.");
console.log("Deployment transaction:", deploymentTx.hash);
const receipt = await deploymentTx.wait();
if (!receipt || receipt.status !== 1) throw new Error("USDC marketplace deployment did not confirm.");

const address = await contract.getAddress();
if (await provider.getCode(address) === "0x") throw new Error("No runtime bytecode found after deployment.");
const checks = await Promise.all([contract.owner(), contract.registry(), contract.treasury(), contract.feeBps(), contract.paymentToken()]);
if (String(checks[0]).toLowerCase() !== owner.toLowerCase()) throw new Error("Owner verification failed.");
if (String(checks[1]).toLowerCase() !== registry.toLowerCase()) throw new Error("Registry verification failed.");
if (String(checks[2]).toLowerCase() !== treasury.toLowerCase()) throw new Error("Treasury verification failed.");
if (Number(checks[3]) !== feeBps) throw new Error("Fee verification failed.");
if (String(checks[4]).toLowerCase() !== USDC.toLowerCase()) throw new Error("Payment-token verification failed.");

const record = {
  chainId: Number(chainId), network: "Base mainnet", address, paymentToken: USDC,
  paymentTokenSymbol: symbol, paymentTokenDecimals: Number(decimals),
  deploymentTransaction: deploymentTx.hash, deploymentBlock: receipt.blockNumber,
  deployer: wallet.address, owner, registry, treasury, feeBps,
  verifiedRuntimeCode: true, frontendEnabled: false
};
const output = path.join(root, "art", "deployments", "usdc-marketplace-base.json");
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(record, null, 2) + "\n");
console.log("USDC marketplace deployed and constructor state verified:");
console.log(JSON.stringify(record, null, 2));
console.log("Keep frontendEnabled false until independent review and complete UI/chain verification pass.");
