export type IpFamily = "ipv4" | "ipv6"

export type GeoInfo = {
  location: string | null
  org: string | null
  isp: string | null
  asn: string | null
  asname: string | null
  countryCode: string | null
  source: string | null
}

export type GeoState =
  | "loading"
  | { status: "ok"; info: GeoInfo }
  | { status: "unavailable"; message: string }
  | { status: "error"; message: string }

export type IpLookupResult =
  | { status: "ok"; address: string; geo: GeoState }
  | { status: "unavailable"; message: string }
  | { status: "error"; message: string }

const IPV4_RE =
  /^(?:(?:25[0-5]|2[0-4]\d|[01]?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d?\d)$/
const IPV6_RE =
  /^(?:[0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$|^(?:[0-9a-fA-F]{0,4}:){1,7}:$|^:(?::[0-9a-fA-F]{0,4}){1,7}$/

/** Same-origin echoes on ip.openss.cc (HK OpenResty). No third-party CDNs. */
export const IP_ECHO = {
  ipv4Json: "/api/ipv4.json",
  ipv4Text: "/api/ipv4",
  ipv6Json: "/api/ipv6.json",
  ipv6Text: "/api/ipv6",
  anyJson: "/api/ip.json",
  anyText: "/api/ip",
  /**
   * Dual-stack sibling on openss.cc (has AAAA). Used only as an IPv6 attempt when
   * the browser can reach the HK node over IPv6. Same machine as ip.openss.cc.
   */
  openssIpv6Json: "https://openss.cc/__getmyip/ipv6.json",
  /** Same-origin geo proxy (HK → ip-api / ipwho). */
  geoJson: "/api/geo.json",
} as const

export function isIpv4(value: string): boolean {
  return IPV4_RE.test(value.trim())
}

export function isIpv6(value: string): boolean {
  const trimmed = value.trim()
  return trimmed.includes(":") && IPV6_RE.test(trimmed)
}

/** Prefer org, then ISP, then AS name / ASN for the "owning org" line. */
export function formatOrg(info: GeoInfo): string | null {
  const org = info.org?.trim()
  if (org) return org
  const isp = info.isp?.trim()
  if (isp) return isp
  const asname = info.asname?.trim()
  const asn = info.asn?.trim()
  if (asname && asn) return `${asname} (${asn})`
  return asname || asn || null
}

async function fetchText(url: string, init?: RequestInit): Promise<string> {
  const response = await fetch(url, {
    ...init,
    cache: "no-store",
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return (await response.text()).trim()
}

async function fetchJsonIp(url: string): Promise<string> {
  const response = await fetch(url, { cache: "no-store" })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  const data = (await response.json()) as { ip?: string }
  if (!data.ip) {
    throw new Error("Missing ip field")
  }
  return data.ip.trim()
}

export async function lookupGeo(ip: string): Promise<GeoState> {
  try {
    const url = `${IP_ECHO.geoJson}?ip=${encodeURIComponent(ip)}`
    const response = await fetch(url, { cache: "no-store" })
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    const data = (await response.json()) as {
      location?: string | null
      org?: string | null
      isp?: string | null
      asn?: string | null
      asname?: string | null
      countryCode?: string | null
      source?: string | null
      error?: string
      message?: string
    }
    if (data.error) {
      return {
        status: "error",
        message: data.message || data.error,
      }
    }
    const info: GeoInfo = {
      location: data.location ?? null,
      org: data.org ?? null,
      isp: data.isp ?? null,
      asn: data.asn ?? null,
      asname: data.asname ?? null,
      countryCode: data.countryCode ?? null,
      source: data.source ?? null,
    }
    if (!info.location && !formatOrg(info)) {
      return {
        status: "unavailable",
        message: "No location or organization data for this address.",
      }
    }
    return { status: "ok", info }
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : String(error),
    }
  }
}

async function lookupIpv4Address(): Promise<
  Exclude<IpLookupResult, { status: "ok" }> | { status: "ok"; address: string }
> {
  const attempts: Array<() => Promise<string>> = [
    () => fetchJsonIp(IP_ECHO.ipv4Json),
    () => fetchText(IP_ECHO.ipv4Text),
    async () => {
      const address = await fetchJsonIp(IP_ECHO.anyJson)
      if (!isIpv4(address)) {
        throw new Error(`Expected IPv4, got ${address}`)
      }
      return address
    },
  ]

  const errors: string[] = []
  for (const attempt of attempts) {
    try {
      const address = await attempt()
      if (!isIpv4(address)) {
        errors.push(`Unexpected response: ${address}`)
        continue
      }
      return { status: "ok", address }
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error))
    }
  }

  return {
    status: "error",
    message: errors[0] ?? "Could not resolve IPv4",
  }
}

async function lookupIpv6Address(): Promise<
  Exclude<IpLookupResult, { status: "ok" }> | { status: "ok"; address: string }
> {
  const attempts: Array<() => Promise<string>> = [
    () => fetchJsonIp(IP_ECHO.ipv6Json),
    () => fetchText(IP_ECHO.ipv6Text),
    () => fetchJsonIp(IP_ECHO.openssIpv6Json),
  ]

  const errors: string[] = []
  for (const attempt of attempts) {
    try {
      const address = await attempt()
      if (!isIpv6(address)) {
        errors.push(`Unexpected response: ${address}`)
        continue
      }
      return { status: "ok", address }
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error))
    }
  }

  const looksUnavailable = errors.every(
    (message) =>
      /failed to fetch|networkerror|load failed|ERR_|HTTP 4\d\d/i.test(
        message,
      ) || message.includes("Unexpected"),
  )

  if (looksUnavailable) {
    return {
      status: "unavailable",
      message: "No public IPv6 address detected for this client or network.",
    }
  }

  return {
    status: "error",
    message: errors[0] ?? "Could not resolve IPv6",
  }
}

async function withGeo(
  result: Exclude<IpLookupResult, { status: "ok" }> | { status: "ok"; address: string },
): Promise<IpLookupResult> {
  if (result.status !== "ok") return result
  const geo = await lookupGeo(result.address)
  return { status: "ok", address: result.address, geo }
}

export async function lookupPublicIps(): Promise<{
  ipv4: IpLookupResult
  ipv6: IpLookupResult
}> {
  const [ipv4Addr, ipv6Addr] = await Promise.all([
    lookupIpv4Address(),
    lookupIpv6Address(),
  ])
  const [ipv4, ipv6] = await Promise.all([withGeo(ipv4Addr), withGeo(ipv6Addr)])
  return { ipv4, ipv6 }
}

/** Resolve IP first (geo loading), then fill geo — for progressive UI. */
export async function lookupFamily(
  family: IpFamily,
  onAddress?: (result: IpLookupResult) => void,
): Promise<IpLookupResult> {
  const addr =
    family === "ipv4" ? await lookupIpv4Address() : await lookupIpv6Address()
  if (addr.status !== "ok") {
    onAddress?.(addr)
    return addr
  }
  const pending: IpLookupResult = {
    status: "ok",
    address: addr.address,
    geo: "loading",
  }
  onAddress?.(pending)
  const geo = await lookupGeo(addr.address)
  const done: IpLookupResult = { status: "ok", address: addr.address, geo }
  onAddress?.(done)
  return done
}

export async function lookupPublicIpsProgressive(handlers: {
  onIpv4: (result: IpLookupResult) => void
  onIpv6: (result: IpLookupResult) => void
}): Promise<void> {
  await Promise.all([
    lookupFamily("ipv4", handlers.onIpv4),
    lookupFamily("ipv6", handlers.onIpv6),
  ])
}
