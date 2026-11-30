# GetMyIp

Minimal Vite + React + TypeScript page that shows your public **IPv4** and **IPv6** addresses using [coss ui](https://coss.com/ui) components.

## Stack

- Vite + React + TypeScript
- Tailwind CSS v4
- coss ui (via `shadcn init @coss/style`)

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173).

## How IPs are fetched

All lookups happen in the browser (no backend):

| Family | Primary | Fallbacks |
| --- | --- | --- |
| IPv4 | `api4.ipify.org` | Cloudflare `1.1.1.1/cdn-cgi/trace`, `ipv4.icanhazip.com` |
| IPv6 | `api6.ipify.org` | `ipv6.icanhazip.com`, then `api64.ipify.org` (only accepted if the response is IPv6) |

IPv6 is often unavailable depending on the client network/ISP. The UI treats that as an **Unavailable** state rather than a hard failure.

## Build

```bash
npm run build
npm run preview
```
