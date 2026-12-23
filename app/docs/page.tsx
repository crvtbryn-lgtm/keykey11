import type { Metadata } from 'next';
import Link from 'next/link';
import { CodeBlock } from '@/components/CodeBlock';

export const metadata: Metadata = {
  title: 'API Documentation',
  description:
    'KeyForge REST API reference: generate hex, Base64, ASCII, UUID, XOR key shares, ChaCha20 keys and seeds with stateless Edge endpoints. Curl, TypeScript and Lua examples.',
};

const TOC = [
  { id: 'overview', label: 'Overview' },
  { id: 'quick-start', label: 'Quick start' },
  { id: 'api', label: 'REST API' },
  { id: 'get-api-key', label: 'GET /api/key' },
  { id: 'get-api-chacha', label: 'GET /api/key/chacha' },
  { id: 'get-api-seed', label: 'GET /api/key/seed' },
  { id: 'post-api-verify', label: 'POST /api/key/verify' },
  { id: 'examples', label: 'Code examples' },
  { id: 'lua', label: 'Lua snippets' },
  { id: 'formats', label: 'Formats & entropy' },
  { id: 'shares', label: 'Secret sharing' },
  { id: 'limits', label: 'Limits & CORS' },
];

const CURL_QUICK = `BASE_URL="https://your-keyforge.vercel.app"

# One lowercase hex key, 32 bytes (64 hex characters)
curl -s "$BASE_URL/api/key?format=hex&length=32&count=1"`;

const CURL_EXAMPLES = `BASE_URL="https://your-keyforge.vercel.app"

# 3 lowercase hex keys, 32 bytes each, prefixed with LGH_
curl -s "$BASE_URL/api/key?format=hex&length=32&count=3&prefix=LGH_&case=lower"

# 32 printable ASCII characters from the uppercase charset
curl -s "$BASE_URL/api/key?format=ascii&length=32&case=upper"

# 16 characters from a custom charset (URL-encode the charset value)
curl -s "$BASE_URL/api/key?format=custom&length=16&charset=ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

# UUID v4 (length is ignored, always 36 characters)
curl -s "$BASE_URL/api/key?format=uuid"

# ChaCha20 key (32 bytes) + nonce (12 bytes)
curl -s "$BASE_URL/api/key/chacha"

# 32-bit PRNG seed
curl -s "$BASE_URL/api/key/seed"

# Verify that shares XOR to the target key
curl -s -X POST "$BASE_URL/api/key/verify" \\
  -H "Content-Type: application/json" \\
  -d '{"shares":["0f0f","f0f0"],"target":"ffff"}'`;

const JSON_KEY_RESPONSE = `{
  "keys": [
    "4c4741310bef281d8f3a6c02b7e41d95a0c3f6128e4b7d09c1a2f356e8b4d7c0"
  ],
  "format": "hex",
  "bytes": 32,
  "entropy_bits": 256,
  "generated_at": "2026-12-23T12:00:00.000Z"
}`;

const JSON_CHACHA_RESPONSE = `{
  "key": "4c4741310bef281d8f3a6c02b7e41d95a0c3f6128e4b7d09c1a2f356e8b4d7c0",
  "nonce": "0bef281d8f3a6c02b7e41d95"
}`;

const JSON_SEED_RESPONSE = `{
  "seed": 197121,
  "hex": "0x00030201"
}`;

const JSON_VERIFY_REQUEST = `{
  "shares": ["0f0f", "f0f0"],
  "target": "ffff"
}`;

const JSON_VERIFY_RESPONSE = `{
  "valid": true,
  "xor_result": "ffff"
}`;

const JSON_ERROR_RESPONSE = `{
  "error": "length must be an integer between 8 and 1024."
}`;

const TS_EXAMPLE = `type KeyResponse = {
  keys: string[];
  format: string;
  bytes: number;
  entropy_bits: number;
  generated_at: string;
};

type VerifyResponse = {
  valid: boolean;
  xor_result: string;
};

const BASE_URL = 'https://your-keyforge.vercel.app';

async function generateKeys(count = 1): Promise<KeyResponse> {
  const params = new URLSearchParams({
    format: 'hex',
    length: '32',
    count: String(count),
    prefix: 'LGH_',
    case: 'lower',
  });

  const res = await fetch(\`\${BASE_URL}/api/key?\${params}\`);
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? \`Request failed: \${res.status}\`);
  }
  return (await res.json()) as KeyResponse;
}

async function verifyShares(shares: string[], target: string): Promise<VerifyResponse> {
  const res = await fetch(\`\${BASE_URL}/api/key/verify\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ shares, target }),
  });
  if (!res.ok) throw new Error(\`Verify failed: \${res.status}\`);
  return (await res.json()) as VerifyResponse;
}

// Usage
const { keys } = await generateKeys(3);
console.log(keys);
console.log(await verifyShares(['0f0f', 'f0f0'], 'ffff'));`;

const BROWSER_CRYPTO_EXAMPLE = `// No server involved: generate a 32-byte key in the browser.
const bytes = crypto.getRandomValues(new Uint8Array(32));
const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

// UUID v4
const id = crypto.randomUUID();

// 32-bit seed
const seed = crypto.getRandomValues(new Uint32Array(1))[0];`;

const LUA_CHACHA = `local key = {
  0x4c, 0x47, 0x41, 0x31, 0x0b, 0xef, 0x28, 0x1d,
  0x8f, 0x3a, 0x6c, 0x02, 0xb7, 0xe4, 0x1d, 0x95,
  0xa0, 0xc3, 0xf6, 0x12, 0x8e, 0x4b, 0x7d, 0x09,
  0xc1, 0xa2, 0xf3, 0x56, 0xe8, 0xb4, 0xd7, 0xc0,
}

local nonce = {
  0x0b, 0xef, 0x28, 0x1d, 0x8f, 0x3a,
  0x6c, 0x02, 0xb7, 0xe4, 0x1d, 0x95,
}`;

const LUA_SEED = `-- 32-bit build seed for PRNG / opcode shuffles
local seed = 197121 -- 0x00030201`;

const LUA_VERIFY = `-- XOR of hex shares; works in Lua 5.4 and Luau (no bit32 required).
local function bxor(a, b)
  local r, bit = 0, 1
  while a > 0 or b > 0 do
    local x, y = a % 2, b % 2
    if x ~= y then r = r + bit end
    a, b, bit = (a - x) // 2, (b - y) // 2, bit * 2
  end
  return r
end

local function hexToBytes(hex)
  hex = hex:gsub("^0[xX]", "")
  local out = {}
  for i = 1, #hex, 2 do
    out[#out + 1] = tonumber(hex:sub(i, i + 1), 16)
  end
  return out
end

local function xorShares(shares)
  local result = {}
  for _, hex in ipairs(shares) do
    local bytes = hexToBytes(hex)
    for i = 1, #bytes do
      result[i] = bxor(result[i] or 0, bytes[i])
    end
  end
  local parts = {}
  for i = 1, #result do
    parts[i] = string.format("%02x", result[i])
  end
  return table.concat(parts)
end

-- Example: these shares reconstruct the target.
local shares = { "0f0f", "f0f0" }
local target = "ffff"

local reconstructed = xorShares(shares)
print(reconstructed == target:lower(), reconstructed) -- true  ffff`;

function Code({ code, lang, filename }: { code: string; lang?: string; filename?: string }) {
  return <CodeBlock code={code} language={lang} filename={filename} className="code-wrap" />;
}

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6">
      <header className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/60 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">
          Documentation
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl">
          KeyForge API reference
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-400 sm:text-base">
          Four stateless REST endpoints running on the Edge runtime. No API key, no account, no
          storage — just call them with <code className="font-mono text-cyan-200">fetch</code>,{' '}
          <code className="font-mono text-cyan-200">curl</code>, or your favorite HTTP client.
        </p>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        {/* TOC */}
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-24">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              On this page
            </p>
            <ul className="space-y-1 border-l border-slate-800">
              {TOC.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="-ml-px block border-l border-transparent py-1 pl-3 text-[13px] text-slate-400 transition-colors hover:border-cyan-400/60 hover:text-cyan-200"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Content */}
        <article className="prose-docs min-w-0 max-w-none">
          <h2 id="overview">Overview</h2>
          <p>
            KeyForge has two independent halves. The web UI generates everything locally in your
            browser with the Web Crypto API. The REST API generates on demand inside Vercel Edge
            Functions using <code>crypto.getRandomValues()</code> (and{' '}
            <code>crypto.randomUUID()</code> for UUID v4). All keys come from the platform CSPRNG —
            never <code>Math.random()</code>.
          </p>
          <ul>
            <li>
              <strong className="text-slate-200">Runtime:</strong> Edge (Web APIs only, no Node
              built-ins, no database).
            </li>
            <li>
              <strong className="text-slate-200">CORS:</strong>{' '}
              <code>Access-Control-Allow-Origin: *</code> on every API response, including errors.
            </li>
            <li>
              <strong className="text-slate-200">Caching:</strong>{' '}
              <code>Cache-Control: no-store, max-age=0</code> on every API response.
            </li>
            <li>
              <strong className="text-slate-200">Storage &amp; logging:</strong> KeyForge neither
              stores nor logs generated keys. Requests are not tied to accounts or cookies.
            </li>
            <li>
              <strong className="text-slate-200">Base URL:</strong> use your own deployment origin,
              e.g. <code>https://your-keyforge.vercel.app</code>. All examples below use a{' '}
              <code>BASE_URL</code> variable.
            </li>
          </ul>

          <h2 id="quick-start">Quick start</h2>
          <Code code={CURL_QUICK} lang="bash" filename="terminal" />
          <p>
            The response is JSON. For a 32-byte hex key without a prefix it looks like this:
          </p>
          <Code code={JSON_KEY_RESPONSE} lang="json" filename="response.json" />

          <h2 id="api">REST API</h2>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Method</th>
                  <th>Path</th>
                  <th>Purpose</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>GET</code>
                  </td>
                  <td>
                    <code>/api/key</code>
                  </td>
                  <td>Generate 1–100 keys in a chosen format</td>
                </tr>
                <tr>
                  <td>
                    <code>POST</code>
                  </td>
                  <td>
                    <code>/api/key/verify</code>
                  </td>
                  <td>Check that hex shares XOR to a target key</td>
                </tr>
                <tr>
                  <td>
                    <code>GET</code>
                  </td>
                  <td>
                    <code>/api/key/chacha</code>
                  </td>
                  <td>Generate a 32-byte key and 12-byte nonce</td>
                </tr>
                <tr>
                  <td>
                    <code>GET</code>
                  </td>
                  <td>
                    <code>/api/key/seed</code>
                  </td>
                  <td>Generate a random unsigned 32-bit seed</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Every endpoint also answers <code>OPTIONS</code> with a <code>204</code> preflight
            response so browser clients can call the API cross-origin.
          </p>

          <h3 id="get-api-key">GET /api/key</h3>
          <p>
            Query parameters:
          </p>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Parameter</th>
                  <th>Values</th>
                  <th>Default</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>format</code>
                  </td>
                  <td>
                    <code>hex</code>, <code>base64</code>, <code>base64url</code>,{' '}
                    <code>ascii</code>, <code>uuid</code>, <code>custom</code>
                  </td>
                  <td>
                    <code>hex</code>
                  </td>
                  <td>Anything else returns 400.</td>
                </tr>
                <tr>
                  <td>
                    <code>length</code>
                  </td>
                  <td>integer 8–1024</td>
                  <td>
                    <code>32</code>
                  </td>
                  <td>
                    Bytes for <code>hex</code>, <code>base64</code>, <code>base64url</code>;
                    characters for <code>ascii</code> and <code>custom</code>. Ignored for{' '}
                    <code>uuid</code>.
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>count</code>
                  </td>
                  <td>integer 1–100</td>
                  <td>
                    <code>1</code>
                  </td>
                  <td>Number of keys in the <code>keys</code> array.</td>
                </tr>
                <tr>
                  <td>
                    <code>charset</code>
                  </td>
                  <td>string, URL-encoded</td>
                  <td>—</td>
                  <td>
                    Required when <code>format=custom</code>. 2–256 unique characters; duplicates
                    are collapsed; control characters are rejected.
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>prefix</code>
                  </td>
                  <td>string, up to 64 chars</td>
                  <td>—</td>
                  <td>
                    Prepended to every key after case conversion (e.g. <code>LGH_</code>). Public
                    prefix; adds no entropy.
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>case</code>
                  </td>
                  <td>
                    <code>lower</code>, <code>upper</code>, <code>mixed</code>
                  </td>
                  <td>
                    <code>lower</code> for hex, <code>mixed</code> otherwise
                  </td>
                  <td>
                    Applies to <code>hex</code> and <code>ascii</code>. For hex,{' '}
                    <code>mixed</code> randomizes the case of each digit.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>Response fields:</p>
          <ul>
            <li>
              <code>keys</code> — array of generated strings (prefix already included).
            </li>
            <li>
              <code>format</code> — the requested format.
            </li>
            <li>
              <code>bytes</code> — byte length of the random material (16 for UUID, otherwise{' '}
              <code>length</code>).
            </li>
            <li>
              <code>entropy_bits</code> — generator entropy in bits, rounded to an integer.
            </li>
            <li>
              <code>generated_at</code> — ISO-8601 UTC timestamp.
            </li>
          </ul>
          <Code code={CURL_EXAMPLES} lang="bash" filename="curl examples" />
          <p>
            Invalid parameters return <code>400</code> with a JSON error body:
          </p>
          <Code code={JSON_ERROR_RESPONSE} lang="json" filename="400 response" />

          <h3 id="get-api-chacha">GET /api/key/chacha</h3>
          <p>
            No parameters. Returns a 256-bit key and a 96-bit nonce, both lowercase hex (64 and 24
            characters). Suitable for ChaCha20 (RFC 8439, 32-byte key + 12-byte nonce) and
            ChaCha20-Poly1305. Never reuse a nonce with the same key.
          </p>
          <Code code={JSON_CHACHA_RESPONSE} lang="json" filename="response.json" />

          <h3 id="get-api-seed">GET /api/key/seed</h3>
          <p>
            No parameters. Returns an unsigned 32-bit integer (0–4294967295) plus its zero-padded
            8-digit hex form. Intended for build seeds, opcode shuffles and reproducible layouts —
            not for cryptographic secrets.
          </p>
          <Code code={JSON_SEED_RESPONSE} lang="json" filename="response.json" />

          <h3 id="post-api-verify">POST /api/key/verify</h3>
          <p>
            Body: a JSON object with <code>shares</code> (non-empty array of non-empty hex strings)
            and <code>target</code> (hex string). An optional <code>0x</code> prefix is accepted
            on each value; hex is case-insensitive. Shorter shares are left-padded with zero bytes,
            so all inputs behave like big-endian integers.
          </p>
          <Code code={JSON_VERIFY_REQUEST} lang="json" filename="request.json" />
          <p>
            The response always contains <code>xor_result</code> (lowercase hex) and{' '}
            <code>valid</code>, which is <code>true</code> only when <code>xor_result</code>{' '}
            equals <code>target</code>.
          </p>
          <Code code={JSON_VERIFY_RESPONSE} lang="json" filename="response.json" />

          <h2 id="examples">Code examples</h2>
          <h3>TypeScript / JavaScript (fetch)</h3>
          <Code code={TS_EXAMPLE} lang="ts" filename="keyforge-client.ts" />
          <h3>Browser Web Crypto (no API call)</h3>
          <Code code={BROWSER_CRYPTO_EXAMPLE} lang="js" filename="browser-crypto.js" />

          <h2 id="lua">Lua snippets for your obfuscator</h2>
          <p>
            The <Link href="/">web UI</Link> can generate these snippets directly with the{' '}
            <strong className="text-slate-200">Copy as Lua table</strong> button. Both Luau and Lua
            5.4 accept hex numeric literals and trailing commas in table constructors.
          </p>
          <h3>ChaCha20 key + nonce</h3>
          <Code code={LUA_CHACHA} lang="lua" filename="chacha20-key.lua" />
          <h3>Build seed</h3>
          <Code code={LUA_SEED} lang="lua" filename="seed.lua" />
          <h3>Reconstruct XOR shares</h3>
          <p>
            This helper avoids <code>bit32</code>, so the same code runs in Lua 5.4 and Luau. It
            uses the <code>//</code> integer division operator supported by both runtimes.
          </p>
          <Code code={LUA_VERIFY} lang="lua" filename="xor-shares.lua" />

          <h2 id="formats">Formats &amp; entropy</h2>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Format</th>
                  <th>Length means</th>
                  <th>Output</th>
                  <th>Entropy bits</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>hex</code>
                  </td>
                  <td>random bytes</td>
                  <td>
                    <code>2 × length</code> hex characters
                  </td>
                  <td>
                    <code>8 × length</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>base64</code>
                  </td>
                  <td>random bytes</td>
                  <td>
                    <code>4 × ceil(length / 3)</code> chars with <code>=</code> padding
                  </td>
                  <td>
                    <code>8 × length</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>base64url</code>
                  </td>
                  <td>random bytes</td>
                  <td>
                    Same as Base64 with <code>-</code>, <code>_</code> and no padding
                  </td>
                  <td>
                    <code>8 × length</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>ascii</code>
                  </td>
                  <td>characters</td>
                  <td>
                    Characters from the selected case charset (letters, digits,{' '}
                    <code>!@#$%^&amp;*()-_=+[]{};:,.?</code>)
                  </td>
                  <td>
                    <code>length × log2(charset size)</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>uuid</code>
                  </td>
                  <td>ignored</td>
                  <td>
                    36-character UUID v4 (version and variant bits fixed)
                  </td>
                  <td>
                    <code>122</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>custom</code>
                  </td>
                  <td>characters</td>
                  <td>Characters from your own charset</td>
                  <td>
                    <code>length × log2(unique charset size)</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Entropy counts the randomness of the generator, not the length of the printable
            string. Encoding bytes as Base64 or adding a prefix does not change the entropy. For
            ASCII and custom charsets, characters are picked with rejection sampling (not{' '}
            <code>byte % charset.length</code>), so every character is uniformly distributed.
          </p>
          <p>
            <strong className="text-slate-200">Case.</strong> For hex, <code>lower</code> and{' '}
            <code>upper</code> change the output alphabet and <code>mixed</code> chooses upper or
            lower case independently per digit. For ASCII, the three charsets are: lowercase
            letters + digits + symbols, uppercase letters + digits + symbols, and both letter cases
            + digits + symbols.
          </p>

          <h2 id="shares">Secret sharing (XOR)</h2>
          <p>
            KeyForge implements additive secret sharing over XOR. To split a target key{' '}
            <code>T</code> into <code>N</code> shares, <code>N − 1</code> shares are random and the
            last share is derived:
          </p>
          <p className="font-mono text-[13px] text-slate-200">
            S<sub>N</sub> = T ⊕ S<sub>1</sub> ⊕ S<sub>2</sub> ⊕ … ⊕ S<sub>N−1</sub>
          </p>
          <p>
            Therefore <code>S1 ⊕ S2 ⊕ … ⊕ SN = T</code>. Every individual share is uniform random,
            so any proper subset of shares is statistically independent of the target. This is an{' '}
            <strong className="text-slate-200">N-of-N</strong> scheme: lose one share and the key is
            gone; every share must be kept private. It is not threshold secret sharing — if you
            need “any 3 of 5”, use Shamir secret sharing instead.
          </p>
          <p>
            The <Link href="/">Key Shares tab</Link> generates 2–16 shares, displays the target and
            each share, and includes a <strong className="text-slate-200">Verify XOR</strong>{' '}
            button. Programmatic clients can call <code>POST /api/key/verify</code>.
          </p>

          <h2 id="limits">Limits, CORS &amp; error handling</h2>
          <ul>
            <li>
              <strong className="text-slate-200">Length:</strong> 8–1024 for API formats other than
              UUID (the UI additionally accepts any custom value from 1 to 1024).{' '}
              <strong className="text-slate-200">Count:</strong> 1–100 keys per request.
            </li>
            <li>
              <strong className="text-slate-200">Verify:</strong> 1–128 shares, each up to 4096
              bytes (8192 hex characters).
            </li>
            <li>
              <strong className="text-slate-200">Rate limiting:</strong> none in the app. Vercel’s
              free tier applies its own platform limits; if you need guarantees for production
              traffic, add rate limiting at the edge or self-host.
            </li>
            <li>
              <strong className="text-slate-200">Status codes:</strong> <code>200</code> success,{' '}
              <code>204</code> CORS preflight, <code>400</code> validation error,{' '}
              <code>500</code> unexpected generation failure.
            </li>
            <li>
              <strong className="text-slate-200">Headers:</strong>{' '}
              <code>Access-Control-Allow-Origin: *</code>, <code>Cache-Control: no-store</code>,{' '}
              <code>X-Content-Type-Options: nosniff</code>, JSON content type.
            </li>
            <li>
              <strong className="text-slate-200">No secrets in requests:</strong> the API only
              sends newly generated random values back. Do not paste existing private keys into
              URLs or third-party services — generate locally in the browser when in doubt.
            </li>
          </ul>
          <p>
            Curious what KeyForge does not do? Read the <Link href="/about">About page</Link> for
            the privacy and security model.
          </p>
        </article>
      </div>
    </div>
  );
}
