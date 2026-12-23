import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const deployment = JSON.parse(readFileSync(resolve(root, "contracts/art/deployments/base.json"), "utf8"));
const config = JSON.parse(readFileSync(resolve(root, "public/config.json"), "utf8"));

const sameAddress = (actual, expected, label) => {
  assert.equal(String(actual).toLowerCase(), String(expected).toLowerCase(), label + " must match the checked-in Base deployment manifest");
};
const sameHash = (actual, expected, label) => {
  assert.equal(String(actual).toLowerCase(), String(expected).toLowerCase(), label + " must match the checked-in Base deployment manifest");
};

assert.equal(config.chainId, 8453, "Public runtime config must target Base mainnet");
sameAddress(config.registry, deployment.contracts.registry, "Registry address");
sameAddress(config.originals, deployment.contracts.originals, "Originals address");
sameAddress(config.marketplace, deployment.contracts.marketplace, "Marketplace address");
sameHash(config.originalsDeploymentTx, deployment.transactions.deployOriginals, "Originals deployment transaction");
sameHash(config.marketplaceDeploymentTx, deployment.transactions.deployMarketplace, "Marketplace deployment transaction");

assert.equal(config.creatorAttestation ?? null, null, "Creator attestation must remain unset until separately deployed and explicitly approved");
assert.equal(config.creatorAttestationDeploymentBlock ?? null, null, "Creator attestation deployment block must remain unset before deployment");

console.log("Verified public Base runtime configuration against the deployment manifest.");
console.log("V1 contract addresses and deployment transaction hashes match; V2 creator attestation remains undeployed.");
