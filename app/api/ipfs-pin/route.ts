/**
 * IPFS pinning stack for uploads. Anything uploaded through PLUCO gets
 * an ipfs:// metadata address — never a hosted URL.
 *
 * Providers are tried largest-free-first with automatic failover:
 *   MinPin (10 GiB) -> Apillon (3 GB) -> Pinata (1 GB, live)
 *   -> Filebase (1 GB) -> Octopin (1 GB)
 * Each provider is enabled only when its Worker secret exists, so the
 * stack works with whatever subset is configured and grows as free
 * accounts are added. Secrets never reach browsers. Callers must
 * present their Supabase account session so anonymous traffic cannot
 * burn pinning quota. With no provider configured this returns an
 * honest 503 — uploads fail closed, never hosted.
 *
 * Durability: a successful upload anywhere other than MinPin is also
 * pinned by CID on MinPin (free) so the onchain ipfs://CID has two
 * independent pinners.
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://yoobqiijmwgfwxfxftsl.supabase.co";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_3UpAOf75VnHjdlQFsnBMNQ_5CHWFVdW";
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_JSON_BYTES = 256 * 1024;
const CID_PATTERN = /^(Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{20,})$/;
const CID_SEARCH = /(Qm[1-9A-HJ-NP-Za-km-z]{44}|baf[a-z2-7]{20,})/;

type Upload = { bytes: ArrayBuffer; name: string; type: string; json: unknown | null };
type Provider = { name: string; run: (u: Upload) => Promise<string> };

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

async function requireAccount(request: Request): Promise<boolean> {
  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ") || auth.length < 20) return false;
  try {
    const response = await fetch(SUPABASE_URL + "/auth/v1/user", {
      headers: { authorization: auth, apikey: SUPABASE_KEY },
    });
    return response.ok;
  } catch {
    return false;
  }
}

function validCid(value: unknown): string {
  return typeof value === "string" && CID_PATTERN.test(value) ? value : "";
}

/** Kubo RPC add (MinPin, Filebase): multipart file, NDJSON {Hash}. */
async function kuboAdd(url: string, token: string, u: Upload): Promise<string> {
  const form = new FormData();
  form.append("file", new Blob([u.bytes], { type: u.type }), u.name);
  const response = await fetch(url, {
    method: "POST",
    headers: { authorization: "Bearer " + token },
    body: form,
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error("status " + response.status);
  const text = await response.text();
  let cid = "";
  for (const line of text.trim().split("\n")) {
    try {
      const row = JSON.parse(line) as { Hash?: unknown };
      cid = validCid(row.Hash) || cid;
    } catch { /* keep scanning */ }
  }
  if (!cid) throw new Error("no valid CID returned");
  return cid;
}

async function pinata(jwt: string, u: Upload): Promise<string> {
  let response: Response;
  if (u.json !== null) {
    response = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
      method: "POST",
      headers: { authorization: "Bearer " + jwt, "content-type": "application/json" },
      body: JSON.stringify({
        pinataContent: u.json,
        pinataMetadata: { name: u.name.slice(0, 120) },
        pinataOptions: { cidVersion: 1 },
      }),
      signal: AbortSignal.timeout(30000),
    });
  } else {
    const form = new FormData();
    form.append("file", new Blob([u.bytes], { type: u.type }), u.name);
    form.append("pinataMetadata", JSON.stringify({ name: u.name }));
    form.append("pinataOptions", JSON.stringify({ cidVersion: 1 }));
    response = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: { authorization: "Bearer " + jwt },
      body: form,
      signal: AbortSignal.timeout(30000),
    });
  }
  if (!response.ok) throw new Error("status " + response.status);
  const result = (await response.json().catch(() => null)) as { IpfsHash?: unknown } | null;
  const cid = validCid(result?.IpfsHash);
  if (!cid) throw new Error("no valid CID returned");
  return cid;
}

/** Apillon: signed-URL session upload, end with directSync, poll CID. */
async function apillon(key: string, secret: string, bucket: string, u: Upload): Promise<string> {
  const auth = "Basic " + btoa(key + ":" + secret);
  const base = "https://api.apillon.io/storage/" + encodeURIComponent(bucket);
  const start = await fetch(base + "/upload", {
    method: "POST",
    headers: { authorization: auth, "content-type": "application/json" },
    body: JSON.stringify({ files: [{ fileName: u.name, contentType: u.type }] }),
    signal: AbortSignal.timeout(20000),
  });
  if (!start.ok) throw new Error("status " + start.status);
  const started = (await start.json().catch(() => null)) as {
    data?: { sessionUuid?: unknown; files?: Array<{ url?: unknown; fileUuid?: unknown }> };
  } | null;
  const sessionUuid = typeof started?.data?.sessionUuid === "string" ? started.data.sessionUuid : "";
  const file = started?.data?.files?.[0];
  const signedUrl = typeof file?.url === "string" ? file.url : "";
  const fileUuid = typeof file?.fileUuid === "string" ? file.fileUuid : "";
  if (!sessionUuid || !signedUrl) throw new Error("no upload session returned");
  const put = await fetch(signedUrl, { method: "PUT", body: u.bytes, signal: AbortSignal.timeout(30000) });
  if (!put.ok) throw new Error("signed upload status " + put.status);
  const end = await fetch(base + "/upload/" + encodeURIComponent(sessionUuid) + "/end", {
    method: "POST",
    headers: { authorization: auth, "content-type": "application/json" },
    body: JSON.stringify({ directSync: true }),
    signal: AbortSignal.timeout(20000),
  });
  if (!end.ok) throw new Error("end session status " + end.status);
  for (let attempt = 0; attempt < 6; attempt++) {
    const list = await fetch(base + "/content?limit=20&page=1&orderBy=createTime&desc=true", {
      headers: { authorization: auth },
      signal: AbortSignal.timeout(15000),
    }).catch(() => null);
    if (list?.ok) {
      const body = (await list.json().catch(() => null)) as {
        data?: { items?: Array<{ CID?: unknown; fileUuid?: unknown; name?: unknown }> };
      } | null;
      const items = body?.data?.items || [];
      const match = items.find((i) => (fileUuid && i.fileUuid === fileUuid) || i.name === u.name);
      const cid = validCid(match?.CID);
      if (cid) return cid;
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  throw new Error("CID not ready after sync");
}

async function octopin(apiKey: string, u: Upload): Promise<string> {
  const form = new FormData();
  form.append("file", new Blob([u.bytes], { type: u.type }), u.name);
  const response = await fetch("https://upload.octopin.app/api/upload", {
    method: "POST",
    headers: { authorization: "Bearer " + apiKey },
    body: form,
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error("status " + response.status);
  const text = await response.text();
  const match = text.match(CID_SEARCH);
  const cid = match ? validCid(match[1]) : "";
  if (!cid) throw new Error("no valid CID returned");
  return cid;
}

/** Provider chain, largest free tier first; secret-gated. */
function providers(): Provider[] {
  const env = process.env;
  const chain: Provider[] = [];
  if (env.MINPIN_TOKEN) {
    chain.push({
      name: "minpin",
      run: (u) => kuboAdd("https://pinning.minpin.me/api/v0/add?cid-version=1", env.MINPIN_TOKEN as string, u),
    });
  }
  if (env.APILLON_API_KEY && env.APILLON_API_SECRET && env.APILLON_BUCKET_UUID) {
    chain.push({
      name: "apillon",
      run: (u) => apillon(env.APILLON_API_KEY as string, env.APILLON_API_SECRET as string, env.APILLON_BUCKET_UUID as string, u),
    });
  }
  if (env.PINATA_JWT) {
    chain.push({ name: "pinata", run: (u) => pinata(env.PINATA_JWT as string, u) });
  }
  if (env.FILEBASE_IPFS_TOKEN) {
    chain.push({
      name: "filebase",
      run: (u) => kuboAdd("https://rpc.filebase.io/api/v0/add?cid-version=1", env.FILEBASE_IPFS_TOKEN as string, u),
    });
  }
  if (env.OCTOPIN_API_KEY) {
    chain.push({ name: "octopin", run: (u) => octopin(env.OCTOPIN_API_KEY as string, u) });
  }
  return chain;
}

/** Second independent pin of the same CID on MinPin (free pin-by-CID). */
async function dualPinOnMinPin(cid: string): Promise<boolean> {
  const token = process.env.MINPIN_TOKEN;
  if (!token) return false;
  try {
    const response = await fetch(
      "https://pinning.minpin.me/api/v0/pin/add?arg=" + encodeURIComponent(cid),
      { method: "POST", headers: { authorization: "Bearer " + token }, signal: AbortSignal.timeout(15000) },
    );
    return response.ok;
  } catch {
    return false;
  }
}

export async function POST(request: Request): Promise<Response> {
  const chain = providers();
  if (chain.length === 0) {
    return json({
      error: "IPFS pinning is not configured yet (no provider secret set: MINPIN_TOKEN, APILLON_*, PINATA_JWT, FILEBASE_IPFS_TOKEN, OCTOPIN_API_KEY). Nothing was uploaded.",
    }, 503);
  }
  if (!(await requireAccount(request))) {
    return json({ error: "Sign in to your PLUCO account before uploading." }, 401);
  }

  const contentType = request.headers.get("content-type") || "";
  let upload: Upload;
  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) return json({ error: "No file was provided." }, 400);
    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      return json({ error: "File must be between 1 byte and 25 MB." }, 400);
    }
    upload = {
      bytes: await file.arrayBuffer(),
      name: file.name || "pluco-upload",
      type: file.type || "application/octet-stream",
      json: null,
    };
  } else {
    const body = await request.text().catch(() => "");
    if (!body || body.length > MAX_JSON_BYTES) return json({ error: "Metadata JSON is missing or too large." }, 400);
    let parsed: { json?: unknown; name?: unknown };
    try { parsed = JSON.parse(body) as typeof parsed; } catch { return json({ error: "Metadata must be valid JSON." }, 400); }
    if (!parsed.json || typeof parsed.json !== "object") return json({ error: "Metadata JSON is missing." }, 400);
    const name = typeof parsed.name === "string" && parsed.name ? parsed.name.slice(0, 120) : "pluco-metadata";
    upload = {
      bytes: new TextEncoder().encode(JSON.stringify(parsed.json)).buffer as ArrayBuffer,
      name: name.endsWith(".json") ? name : name + ".json",
      type: "application/json",
      json: parsed.json,
    };
  }

  const failures: string[] = [];
  for (const provider of chain) {
    try {
      const cid = await provider.run(upload);
      const dualPinned = provider.name === "minpin" ? true : await dualPinOnMinPin(cid);
      return json({ cid, uri: "ipfs://" + cid, provider: provider.name, dualPinned }, 200);
    } catch (error) {
      // Quota/full/429/5xx/timeout: fail over to the next free provider.
      failures.push(provider.name + " (" + (error instanceof Error ? error.message : "failed") + ")");
    }
  }
  return json({
    error: "IPFS pinning failed on every configured provider: " + failures.join(", ") + ". Nothing was uploaded as a hosted file instead.",
  }, 502);
}
