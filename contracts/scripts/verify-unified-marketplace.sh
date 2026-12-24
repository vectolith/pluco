#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
CONTRACT_DIR="$ROOT_DIR/contracts"
MANIFEST="$CONTRACT_DIR/art/deployments/unified-marketplace-base.json"
RPC_URL="${BASE_RPC_URL:-https://mainnet.base.org}"

for command in forge cast jq python3; do
  command -v "$command" >/dev/null 2>&1 || { echo "$command is required." >&2; exit 1; }
done
[[ -f "$MANIFEST" ]] || { echo "Unified marketplace deployment manifest not found: $MANIFEST" >&2; exit 1; }

cd "$CONTRACT_DIR"
forge build --force

chain_id="$(cast chain-id --rpc-url "$RPC_URL")"
[[ "$chain_id" == "8453" ]] || { echo "Expected Base chain 8453, received $chain_id." >&2; exit 1; }

address="$(jq -er '.address' "$MANIFEST")"
tx_hash="$(jq -er '.deploymentTransaction' "$MANIFEST")"
expected_owner="$(jq -er '.owner' "$MANIFEST")"
expected_registry="$(jq -er '.registry' "$MANIFEST")"
expected_treasury="$(jq -er '.treasury' "$MANIFEST")"
expected_fee="$(jq -er '.feeBps' "$MANIFEST")"
expected_block="$(jq -er '.deploymentBlock' "$MANIFEST")"

receipt="$(cast receipt "$tx_hash" --rpc-url "$RPC_URL" --json)"
[[ "$(jq -r '.status' <<<"$receipt")" == "0x1" ]] || { echo "Deployment transaction failed." >&2; exit 1; }
actual_address="$(jq -er '.contractAddress' <<<"$receipt")"
[[ "${actual_address,,}" == "${address,,}" ]] || { echo "Deployment receipt address mismatch." >&2; exit 1; }
actual_block="$(cast to-dec "$(jq -er '.blockNumber' <<<"$receipt")")"
[[ "$actual_block" == "$expected_block" ]] || { echo "Deployment block mismatch." >&2; exit 1; }

code="$(cast code "$address" --rpc-url "$RPC_URL")"
[[ "$code" != "0x" ]] || { echo "No runtime code at $address." >&2; exit 1; }
python3 "$ROOT_DIR/contracts/scripts/verify-runtime-bytecode.py" \
  "$CONTRACT_DIR/out/PLUCOMarketplace.sol/PLUCOMarketplace.json" "$code" "PLUCOMarketplace"

assert_equal() {
  local label="$1" actual="$2" expected="$3"
  [[ "${actual,,}" == "${expected,,}" ]] || {
    echo "$label mismatch: expected $expected, received $actual" >&2
    exit 1
  }
  echo "Verified $label: $actual"
}

actual_owner="$(cast call "$address" "owner()(address)" --rpc-url "$RPC_URL")"
actual_registry="$(cast call "$address" "registry()(address)" --rpc-url "$RPC_URL")"
actual_treasury="$(cast call "$address" "treasury()(address)" --rpc-url "$RPC_URL")"
actual_fee="$(cast call "$address" "feeBps()(uint96)" --rpc-url "$RPC_URL")"
assert_equal "owner" "$actual_owner" "$expected_owner"
assert_equal "registry" "$actual_registry" "$expected_registry"
assert_equal "treasury" "$actual_treasury" "$expected_treasury"
assert_equal "fee bps" "$actual_fee" "$expected_fee"

originals="0x1f49c091da217f73493a5b517f490865dbabe15d"
active="$(cast call "$expected_registry" "isActive(address)(bool)" "$originals" --rpc-url "$RPC_URL")"
[[ "$active" == "true" ]] || { echo "Existing PLUCO Originals registration is not active in the reused registry." >&2; exit 1; }

echo "Unified PLUCO marketplace runtime, deployment receipt, owner, registry, treasury, fee and existing collection registration verified on Base."
echo "Frontend offers must remain disabled until independent security review and end-to-end smoke tests are complete."
