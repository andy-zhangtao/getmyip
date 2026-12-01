import { useCallback, useEffect, useState, type CSSProperties } from "react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
} from "@/components/ui/card"
import { IpFamilyRow } from "@/components/IpFamilyRow"
import {
  type IpFamily,
  type IpLookupResult,
  lookupFamily,
  lookupPublicIpsProgressive,
} from "@/lib/ip"
import { InfoIcon, RefreshCwIcon } from "lucide-react"

type FamilyState = "loading" | IpLookupResult

type IpState = {
  ipv4: FamilyState
  ipv6: FamilyState
}

const initialState: IpState = {
  ipv4: "loading",
  ipv6: "loading",
}

export default function App() {
  const [state, setState] = useState<IpState>(initialState)
  const [refreshing, setRefreshing] = useState(false)

  const loadAll = useCallback(async () => {
    setRefreshing(true)
    setState(initialState)
    try {
      await lookupPublicIpsProgressive({
        onIpv4: (result) =>
          setState((prev) => ({ ...prev, ipv4: result })),
        onIpv6: (result) =>
          setState((prev) => ({ ...prev, ipv6: result })),
      })
    } finally {
      setRefreshing(false)
    }
  }, [])

  const loadOne = useCallback(async (family: IpFamily) => {
    setState((prev) => ({ ...prev, [family]: "loading" }))
    await lookupFamily(family, (result) => {
      setState((prev) => ({ ...prev, [family]: result }))
    })
  }, [])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  return (
    <div className="relative min-h-svh overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--color-neutral-200)_0%,_transparent_55%),linear-gradient(180deg,_var(--color-neutral-50),_var(--background))]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
      />

      <main className="relative mx-auto flex min-h-svh w-full max-w-xl flex-col justify-center px-4 py-10 sm:px-6">
        <Card className="w-full overflow-hidden">
          <CardHeader>
            <CardTitle
              className="gmip-enter text-2xl tracking-tight"
              style={{ "--gmip-delay": "0ms" } as CSSProperties}
            >
              GetMyIp
            </CardTitle>
            <CardDescription
              className="gmip-enter"
              style={{ "--gmip-delay": "70ms" } as CSSProperties}
            >
              Your public IPv4 and IPv6 addresses, with location and network
              owner, looked up from this browser.
            </CardDescription>
          </CardHeader>

          <CardPanel className="flex flex-col gap-3">
            <IpFamilyRow
              enterDelayMs={140}
              family="ipv4"
              onRetry={() => void loadOne("ipv4")}
              state={state.ipv4}
            />
            <IpFamilyRow
              enterDelayMs={210}
              family="ipv6"
              onRetry={() => void loadOne("ipv6")}
              state={state.ipv6}
            />

            <Alert
              variant="info"
              className="gmip-enter mt-1"
              style={{ "--gmip-delay": "280ms" } as CSSProperties}
            >
              <InfoIcon />
              <AlertTitle>About IPv6</AlertTitle>
              <AlertDescription>
                <p>
                  IPv6 may be missing when your network, ISP, or browser path
                  only supports IPv4. That is normal.
                </p>
              </AlertDescription>
            </Alert>
          </CardPanel>

          <CardFooter
            className="gmip-enter justify-between gap-3"
            style={{ "--gmip-delay": "320ms" } as CSSProperties}
          >
            <p className="text-muted-foreground text-xs">
              IP + geo via same-origin APIs on this host (openss HK).
            </p>
            <Button
              loading={refreshing}
              onClick={() => void loadAll()}
              size="sm"
              variant="outline"
            >
              <RefreshCwIcon />
              Refresh
            </Button>
          </CardFooter>
        </Card>
      </main>
    </div>
  )
}
