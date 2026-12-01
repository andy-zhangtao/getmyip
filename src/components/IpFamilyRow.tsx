import type { CSSProperties } from "react"
import { CheckIcon, CopyIcon, RefreshCwIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { IpAddressReveal } from "@/components/IpAddressReveal"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import {
  formatOrg,
  type IpFamily,
  type IpLookupResult,
} from "@/lib/ip"
import { cn } from "@/lib/utils"

type LoadState = "loading" | IpLookupResult

const LABELS: Record<IpFamily, string> = {
  ipv4: "IPv4",
  ipv6: "IPv6",
}

function statusBadge(state: LoadState) {
  if (state === "loading") {
    return <Badge variant="secondary">Looking up</Badge>
  }
  if (state.status === "ok") {
    return <Badge variant="success">Ready</Badge>
  }
  if (state.status === "unavailable") {
    return <Badge variant="warning">Unavailable</Badge>
  }
  return <Badge variant="error">Error</Badge>
}

function GeoLines({ state }: { state: Extract<IpLookupResult, { status: "ok" }> }) {
  const geo = state.geo
  if (geo === "loading") {
    return (
      <div className="flex items-center gap-2 text-muted-foreground text-xs gmip-geo-in">
        <Spinner className="size-3.5" />
        <span>Looking up location…</span>
      </div>
    )
  }
  if (geo.status !== "ok") {
    return (
      <p className="text-muted-foreground text-xs leading-relaxed gmip-geo-in">
        {geo.status === "unavailable"
          ? geo.message
          : `Location unavailable (${geo.message})`}
      </p>
    )
  }
  const org = formatOrg(geo.info)
  return (
    <dl className="grid gap-1 text-xs leading-relaxed text-muted-foreground">
      {geo.info.location ? (
        <div
          className="flex flex-wrap gap-x-2 gap-y-0.5 gmip-geo-in"
          style={{ "--gmip-geo-delay": "40ms" } as CSSProperties}
        >
          <dt className="shrink-0 font-medium text-foreground/70">Location</dt>
          <dd className="min-w-0 text-foreground/80">{geo.info.location}</dd>
        </div>
      ) : null}
      {org ? (
        <div
          className="flex flex-wrap gap-x-2 gap-y-0.5 gmip-geo-in"
          style={{ "--gmip-geo-delay": "120ms" } as CSSProperties}
        >
          <dt className="shrink-0 font-medium text-foreground/70">Organization</dt>
          <dd className="min-w-0 text-foreground/80">
            {org}
            {geo.info.asn && !org.includes(geo.info.asn) ? (
              <span className="text-muted-foreground"> · {geo.info.asn}</span>
            ) : null}
          </dd>
        </div>
      ) : null}
    </dl>
  )
}

export function IpFamilyRow({
  family,
  state,
  onRetry,
  enterDelayMs = 0,
}: {
  family: IpFamily
  state: LoadState
  onRetry: () => void
  enterDelayMs?: number
}) {
  const { copyToClipboard, isCopied } = useCopyToClipboard()
  const address = state !== "loading" && state.status === "ok" ? state.address : null
  const detail =
    state === "loading"
      ? "Querying same-origin IP echo…"
      : state.status === "ok"
        ? null
        : state.message

  const badgeKey =
    state === "loading"
      ? "loading"
      : state.status === "ok"
        ? "ok"
        : state.status

  return (
    <div
      className={cn(
        "gmip-enter flex flex-col gap-3 rounded-xl border bg-background/60 px-4 py-4 sm:px-5",
      )}
      style={{ "--gmip-delay": `${enterDelayMs}ms` } as CSSProperties}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <p className="font-medium text-sm tracking-wide">{LABELS[family]}</p>
          <span key={badgeKey} className="gmip-badge-swap inline-flex">
            {statusBadge(state)}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {address ? (
            <Button
              aria-label={`Copy ${LABELS[family]} address`}
              onClick={() => copyToClipboard(address)}
              size="icon-sm"
              variant="outline"
            >
              {isCopied ? (
                <CheckIcon aria-hidden="true" />
              ) : (
                <CopyIcon aria-hidden="true" />
              )}
            </Button>
          ) : null}
          <Button
            aria-label={`Retry ${LABELS[family]} lookup`}
            disabled={state === "loading"}
            onClick={onRetry}
            size="icon-sm"
            variant="ghost"
          >
            <RefreshCwIcon aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="flex min-h-10 flex-col gap-2">
        {state === "loading" ? (
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Spinner className="size-4" />
            <span>{detail}</span>
          </div>
        ) : address && state.status === "ok" ? (
          <>
            <IpAddressReveal address={address} />
            <GeoLines state={state} />
          </>
        ) : (
          <p className="text-muted-foreground text-sm leading-relaxed">{detail}</p>
        )}
      </div>
    </div>
  )
}
