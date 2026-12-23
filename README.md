# KeyForge

**Minimal cryptographic key generator for Lua/Luau obfuscators.** A Next.js 14 web app with a
client-side Web Crypto generator, extra formats for obfuscator pipelines (XOR key shares,
ChaCha20 key + nonce, 32-bit seeds), and four stateless Edge REST endpoints. No database, no
accounts, no storage, no environment variables.

- **Live UI:** `/` — key generator with tabs: Generator · Key Shares · ChaCha20 · Seed
- **Docs:** `/docs` — REST API reference with curl, TypeScript and Lua examples
- **About:** `/about` — privacy model and honest limitations
- **API:** `/api/key`, `/api/key/chacha`, `/api/key/seed`, `/api/key/verify`

---

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyour-username%2Fkeyforge)

> The button above points to the placeholder repository `your-username/keyforge`. Push this folder
> to your own GitHub repository, replace `GITHUB_URL` in `lib/site.ts` and the `repository-url`
> in this README with your repository URL, then the button clones and deploys your copy in one
> click.

No environment variables, no build settings and no external services are required — Vercel
auto-detects Next.js and builds the Edge routes.

### Deploy from the terminal

```bash
npm install -g vercel
vercel          # preview deployment
vercel --prod   # production deployment
```

### Deploy via GitHub integration

1. Push the `keyforge` folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the defaults (Framework Preset: Next.js, Root Directory: `./`) and press **Deploy**.

---

## Local development

Requirements: Node.js **18.17+** (tested on Node 26) and npm.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
npm run typecheck
```

Everything works without `.env` files. The only external service is Vercel itself in production;
locally there are no network calls at runtime (no remote fonts, no analytics, no telemetry).

---

## Features

### Key generator (`/`)

- Formats: **Hex**, **Base64**, **Base64URL**, **Printable ASCII**, **UUID v4**, **Custom charset**
- Length presets (8, 16, 24, 32, 48, 64, 128, 256) plus any custom value from **1 to 1024**
- Generate **1, 5, 10 or 50** keys at once
- Optional **prefix** (for example `LGH_`) and **case** (`lowercase`, `UPPERCASE`, `Mixed`) for
  hex and ASCII
- Per-key **Copy** with a “Copied!” state, **Copy all**, **Download .txt**, **Download .json**
  (metadata: format, length, date, session seed, entropy, options, keys)
- **Entropy meter** in bits with a strength rating

### Key Shares tab

- Split a random 32/16/48/64-byte target into **2–16** shares whose XOR equals the target
- `N − 1` shares are random, the last share is derived: `S_N = T ⊕ S_1 ⊕ … ⊕ S_{N−1}`
- Shows the target key, labelled shares (`random` / `derived`), **Copy all shares**, and an
  independent **Verify XOR** action that recomputes the XOR of the displayed shares

### ChaCha20 Key tab

- Generates a **32-byte key** and **12-byte nonce** (IETF ChaCha20 / RFC 8439)
- Separate fields with individual copy buttons
- **Generate pair** and **Copy as Lua table** (byte arrays in hex)

### Seed tab

- Generates a uniform **uint32** (`0 … 4294967295`), decimal and `0x`-padded hex views
- Copy buttons and a ready **Lua snippet** (`local seed = 12345`)

### REST API (Edge Runtime)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/key` | Generate 1–100 keys |
| `GET` | `/api/key/chacha` | 32-byte key + 12-byte nonce (hex) |
| `GET` | `/api/key/seed` | Random uint32 seed + hex |
| `POST` | `/api/key/verify` | Verify that hex shares XOR to a target |
| `OPTIONS` | `/api/*` | CORS preflight (`204`) |

All API responses include `Cache-Control: no-store, max-age=0`,
`Access-Control-Allow-Origin: *`, `X-Content-Type-Options: nosniff` and
`Access-Control-Allow-Methods: GET, POST, OPTIONS`.

#### `GET /api/key`

| Query | Values | Default | Notes |
|---|---|---|---|
| `format` | `hex`, `base64`, `base64url`, `ascii`, `uuid`, `custom` | `hex` | Unknown values → 400 |
| `length` | integer `8..1024` | `32` | Bytes for hex/base64/base64url; characters for ascii/custom; ignored for uuid |
| `count` | integer `1..100` | `1` | Max 100 keys per request |
| `charset` | string | — | Required for `custom`; 2–256 unique characters, URL-encoded |
| `prefix` | string, ≤ 64 chars | — | Added to every key; does not add entropy |
| `case` | `lower`, `upper`, `mixed` | `lower` for hex, `mixed` otherwise | Applies to hex and ascii |

```bash
curl -s "http://localhost:3000/api/key?format=hex&length=32&count=3&prefix=LGH_&case=lower"
```

```json
{
  "keys": [
    "LGH_4c4741310bef281d8f3a6c02b7e41d95a0c3f6128e4b7d09c1a2f356e8b4d7c0"
  ],
  "format": "hex",
  "bytes": 32,
  "entropy_bits": 256,
  "generated_at": "2026-12-23T12:00:00.000Z"
}
```

Validation errors return `400` with `{ "error": "..." }`.

#### `GET /api/key/chacha`

```json
{ "key": "64 hex chars (32 bytes)", "nonce": "24 hex chars (12 bytes)" }
```

#### `GET /api/key/seed`

```json
{ "seed": 197121, "hex": "0x00030201" }
```

#### `POST /api/key/verify`

```bash
curl -s -X POST "http://localhost:3000/api/key/verify" \
  -H "Content-Type: application/json" \
  -d '{"shares":["0f0f","f0f0"],"target":"ffff"}'
```

```json
{ "valid": true, "xor_result": "ffff" }
```

`shares` must be a non-empty array (≤ 128) of non-empty hex strings; `target` must be non-empty
hex. Optional `0x` prefixes are accepted, hex is case-insensitive, shorter shares are left-padded
with zero bytes. Invalid input returns `400`.

---

## How it works

### Randomness

- **Browser UI:** `crypto.getRandomValues(new Uint8Array(n))` for all bytes and characters;
  `crypto.randomUUID()` for UUID v4 (with a `getRandomValues` fallback when unavailable).
- **Edge API:** the same Web Crypto functions inside `runtime = 'edge'` route handlers.
- **No `Math.random()` anywhere.** ASCII/custom characters are selected with **rejection
  sampling**, so there is no modulo bias. Hex `mixed` case chooses each digit's case with a fresh
  random bit.

### Formats

| Format | `length` means | Output | Entropy bits |
|---|---|---|---|
| `hex` | bytes | `2 × length` chars | `8 × length` |
| `base64` | bytes | `4 × ceil(length / 3)` chars (with `=`) | `8 × length` |
| `base64url` | bytes | Base64 with `-`, `_`, no padding | `8 × length` |
| `ascii` | characters | letters + digits + symbols per case mode | `length × log2(charset size)` |
| `uuid` | ignored | 36-char UUID v4 | `122` |
| `custom` | characters | characters from the user charset | `length × log2(unique charset size)` |

The `case` option for ASCII selects between: lowercase + digits + symbols, uppercase + digits +
symbols, or both cases + digits + symbols, where symbols are `!@#$%^&*()-_=+[]{};:,.?`.

### Secret sharing

XOR additive sharing with `N` shares: `N − 1` shares are random and the final share is
`T ⊕ S_1 ⊕ … ⊕ S_{N−1}`. Therefore `S_1 ⊕ … ⊕ S_N = T`, and any proper subset of shares is
independent of the target. This is **N-of-N** (lose one share, lose the key), not threshold
schemes like Shamir secret sharing.

### Project structure

```
keyforge/
├── app/
│   ├── layout.tsx              # root layout, metadata, header/footer
│   ├── page.tsx                # home — hero + generator + features
│   ├── docs/page.tsx           # API documentation, curl/TS/Lua examples
│   ├── about/page.tsx          # about, privacy model, honest limitations
│   ├── not-found.tsx
│   ├── globals.css             # Tailwind layers + dark theme styles
│   ├── favicon.ico
│   └── api/key/
│       ├── route.ts            # GET /api/key
│       ├── chacha/route.ts     # GET /api/key/chacha
│       ├── seed/route.ts       # GET /api/key/seed
│       └── verify/route.ts     # POST /api/key/verify
├── components/
│   ├── KeyGenerator.tsx        # tabs + main generator form
│   ├── KeyDisplay.tsx          # keys, copy, downloads, entropy meter
│   ├── FormatSelector.tsx
│   ├── LengthSlider.tsx
│   ├── KeySharesTab.tsx
│   ├── ChaChaTab.tsx
│   ├── SeedTab.tsx
│   ├── SiteHeader.tsx
│   ├── SiteFooter.tsx
│   ├── CopyButton.tsx
│   ├── CodeBlock.tsx
│   ├── icons.tsx
│   └── ui/                     # Button, Input, Label
├── lib/
│   ├── keygen.ts               # CSPRNG generation (client + server)
│   ├── formats.ts              # hex/base64/charset/validation/XOR helpers
│   ├── entropy.ts              # entropy calculation and rating
│   ├── lua.ts                  # Lua snippets (byte tables, seed)
│   ├── http.ts                 # CORS/no-store JSON responses
│   ├── site.ts                 # site name + GitHub URL
│   ├── types.ts
│   └── cn.ts
├── next.config.js
├── tailwind.config.ts
├── postcss.config.js
├── tsconfig.json
├── vercel.json                 # CORS + no-store headers for /api/*
├── package.json
├── LICENSE                     # MIT
└── README.md
```

---

## Security & privacy

**What KeyForge does not do**

- No database, Redis, S3 or filesystem writes — generated keys are never stored.
- No application logging of keys, request bodies or responses.
- No accounts, auth, cookies, ads, analytics or third-party requests.
- No environment variables or external services required.

**Honest limitations**

- A compromised device (malware, malicious extension, screen reader) can still see generated
  keys; a CSPRNG does not protect the endpoint itself.
- Application code does not log keys, but Vercel or any reverse proxy in front of your deployment
  can keep standard request metadata under its own policies. GET parameters (such as `prefix`)
  appear in URLs, so never pass existing secret material to the API.
- The `seed` in the downloaded JSON metadata is a random session identifier, **not** a
  reproducible PRNG seed for the keys. Keys come from the OS CSPRNG and cannot be recovered from
  it.
- Entropy depends on the real alphabet size. Small custom charsets reduce bits per character.
- UUID v4 has 122 random bits; 32-bit seeds are for non-security uses (build seeds, opcode
  shuffles), not encryption keys.
- XOR sharing is N-of-N, not threshold sharing.
- There is no in-app rate limiting; Vercel Free Tier quotas and platform limits apply.
- This is a small open-source utility, not an audited security product or KMS.

**Performance notes**

- Generating 100 keys × 32 bytes is a single CSPRNG call sequence with no network round trips;
  it completes in a few milliseconds in a browser.
- The home page is static, uses zero runtime third-party assets, and ships a small first-load JS
  bundle (React + the generator components).
- Copy uses the async Clipboard API with a legacy `execCommand` fallback for non-secure contexts
  or restricted webviews.

---

## Tech stack

- Next.js 14 (App Router) + React 18 + TypeScript (strict)
- Tailwind CSS 3 (custom dark theme, no runtime UI library)
- Web Crypto API (`crypto.getRandomValues`, `crypto.randomUUID`)
- Next.js Edge Runtime for API routes
- No database, no auth, no external services

## License

[MIT](LICENSE)
