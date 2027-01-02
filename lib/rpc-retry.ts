/**
 * Retry with exponential backoff + jitter for rate-limited public RPC
 * reads. Only transient failures retry (429 / -32011 / timeout /
 * network); a genuine revert or bad request fails immediately so real
 * errors are never masked or hammered.
 */

export function isTransientRpcError(err: unknown): boolean {
  const text = err instanceof Error ? err.message : String(err ?? "");
  return /429|rate.?limit|too many|request limit|-32011|-32005|could not coalesce|missing response|failed to fetch|network|timeout|timed out|server error|bad response|ECONNRESET|ETIMEDOUT/i.test(text);
}

export async function withRpcRetry<T>(
  read: () => Promise<T>,
  options: { attempts?: number; baseDelayMs?: number; sleep?: (ms: number) => Promise<void> } = {},
): Promise<T> {
  const attempts = Math.max(1, options.attempts ?? 4);
  const base = options.baseDelayMs ?? 600;
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await read();
    } catch (err) {
      lastError = err;
      if (attempt === attempts - 1 || !isTransientRpcError(err)) throw err;
      // 600ms, 1.2s, 2.4s (+ up to 250ms jitter) — the FallbackProvider
      // rotates endpoints between attempts, so a rate-limited endpoint
      // is not retried instantly.
      await sleep(base * 2 ** attempt + Math.random() * 250);
    }
  }
  throw lastError;
}
