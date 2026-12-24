/** The ETH diamond mark used next to prices, drawn inline so it needs no asset. */
export function EthIcon({ size = 12, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path d="M16 2 6.5 16.2 16 21.6l9.5-5.4L16 2Z" fill="currentColor" opacity="0.55" />
      <path d="M16 2v19.6l9.5-5.4L16 2Z" fill="currentColor" />
      <path d="M16 23.4 6.5 18l9.5 12 9.5-12-9.5 5.4Z" fill="currentColor" opacity="0.55" />
      <path d="M16 30V23.4L25.5 18 16 30Z" fill="currentColor" />
    </svg>
  );
}
