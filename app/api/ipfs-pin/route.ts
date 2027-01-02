/**
 * IPFS pinning for uploads. Anything uploaded through PLUCO gets an
 * ipfs:// metadata address — never a hosted (Supabase) URL.
 *
 * The Pinata JWT lives only in the Worker secret PINATA_JWT; browsers
 * never see it. Callers must present their Supabase account session
 * (verified against Supabase Auth) so anonymous traffic cannot burn
 * the pinning quota. Without the secret this returns an honest 503 —
 * uploads fail closed instead of falling back to hosted URLs.
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://yoobqiijmwgfwxfxftsl.supabase.co";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_3UpAOf75VnHjdlQFsnBMNQ_5CHWFVdW";
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_JSON_BYTES = 256 * 1024;
const CID_PATTERN = /^(Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{20,})$/;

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

export async function POST(request: Request): Promise<Response> {
  const jwt = process.env.PINATA_JWT;
  if (!jwt) {
    return json({ error: "IPFS pinning is not configured yet (PINATA_JWT secret missing). Nothing was uploaded." }, 503);
  }
  if (!(await requireAccount(request))) {
    return json({ error: "Sign in to your PLUCO account before uploading." }, 401);
  }

  const contentType = request.headers.get("content-type") || "";
  let pinataResponse: Response;
  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) return json({ error: "No file was provided." }, 400);
    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      return json({ error: "File must be between 1 byte and 25 MB." }, 400);
    }
    const upstream = new FormData();
    upstream.append("file", file, file.name || "upload");
    upstream.append("pinataMetadata", JSON.stringify({ name: file.name || "pluco-upload" }));
    upstream.append("pinataOptions", JSON.stringify({ cidVersion: 1 }));
    pinataResponse = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: { authorization: "Bearer " + jwt },
      body: upstream,
    }).catch(() => new Response(null, { status: 502 }));
  } else {
    const body = await request.text().catch(() => "");
    if (!body || body.length > MAX_JSON_BYTES) return json({ error: "Metadata JSON is missing or too large." }, 400);
    let parsed: { json?: unknown; name?: unknown };
    try { parsed = JSON.parse(body) as typeof parsed; } catch { return json({ error: "Metadata must be valid JSON." }, 400); }
    if (!parsed.json || typeof parsed.json !== "object") return json({ error: "Metadata JSON is missing." }, 400);
    pinataResponse = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
      method: "POST",
      headers: { authorization: "Bearer " + jwt, "content-type": "application/json" },
      body: JSON.stringify({
        pinataContent: parsed.json,
        pinataMetadata: { name: typeof parsed.name === "string" ? parsed.name.slice(0, 120) : "pluco-metadata" },
        pinataOptions: { cidVersion: 1 },
      }),
    }).catch(() => new Response(null, { status: 502 }));
  }

  if (!pinataResponse.ok) {
    return json({ error: "IPFS pinning failed (" + pinataResponse.status + "). Nothing was uploaded as a hosted file instead." }, 502);
  }
  const result = (await pinataResponse.json().catch(() => null)) as { IpfsHash?: unknown } | null;
  const cid = typeof result?.IpfsHash === "string" ? result.IpfsHash : "";
  if (!CID_PATTERN.test(cid)) return json({ error: "IPFS pinning returned no valid content ID. Nothing was uploaded." }, 502);
  return json({ cid, uri: "ipfs://" + cid }, 200);
}
