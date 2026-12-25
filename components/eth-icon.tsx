/** The ETH mark used next to prices and balances, from the self-hosted asset. */
export function EthIcon({ size = 12, className = "" }: { size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/tokens/eth.png" alt="ETH" width={size} height={size} className={className} />
  );
}
