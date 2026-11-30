export type IpFamily = "ipv4" | "ipv6"

export type IpLookupResult =
  | { status: "ok"; address: string }
  | { status: "unavailable"; message: string }
  | { status: "error"; message: string }

const IPV4_RE =
  /^(?:(?:25[0-5]|2[0-4]\d|[01]?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d?\d)$/
const IPV6_RE =
  /^(?:[0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$|^(?:[0-9a-fA-F]{0,4}:){1,7}:$|^:(?::[0-9a-fA-F]{0,4}){1,7}$/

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

function parseCloudflareTrace(body: string): string | null {
  const line = body.split("\n").find((entry) => entry.startsWith("ip="))
  return line ? line.slice(3).trim() : null
}

async function lookupIpv4(): Promise<IpLookupResult> {
  const attempts: Array<() => Promise<string>> = [
    () => fetchJsonIp("https://api4.ipify.org?format=json"),
    async () => {
      const body = await fetchText("https://1.1.1.1/cdn-cgi/trace")
      const ip = parseCloudflareTrace(body)
      if (!ip) throw new Error("No ip in Cloudflare trace")
      return ip
    },
    () => fetchText("https://ipv4.icanhazip.com"),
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
    () => fetchJsonIp("https://api6.ipify.org?format=json"),
    () => fetchText("https://ipv6.icanhazip.com"),
    async () => {
      // api64 returns IPv6 when available, otherwise IPv4
      const address = await fetchJsonIp("https://api64.ipify.org?format=json")
      if (isIpv4(address)) {
        throw new Error("NO_IPV6")
      }
      return address
    },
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
      const message = error instanceof Error ? error.message : String(error)
      if (message === "NO_IPV6") {
        return {
          status: "unavailable",
          message:
            "No public IPv6 address detected for this client or network.",
        }
      }
      errors.push(message)
    }
  }

  // Browser/network often has no IPv6 path — treat failed dual lookups as unavailable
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
