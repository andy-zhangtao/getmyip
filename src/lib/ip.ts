export type IpFamily = "ipv4" | "ipv6"

export type IpLookupResult =
  | { status: "ok"; address: string }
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
} as const

export function isIpv4(value: string): boolean {
  return IPV4_RE.test(value.trim())
}

export function isIpv6(value: string): boolean {
  const trimmed = value.trim()
  return trimmed.includes(":") && IPV6_RE.test(trimmed)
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

async function lookupIpv4(): Promise<IpLookupResult> {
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

async function lookupIpv6(): Promise<IpLookupResult> {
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

  // Same-origin A-only DNS + no IPv6 path → treat as unavailable, not a hard error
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

export async function lookupPublicIps(): Promise<{
  ipv4: IpLookupResult
  ipv6: IpLookupResult
}> {
  const [ipv4, ipv6] = await Promise.all([lookupIpv4(), lookupIpv6()])
  return { ipv4, ipv6 }
}
