import { useMemo, type CSSProperties } from "react"
import { cn } from "@/lib/utils"

/** Soft blur→sharp stagger on monospace IP digits. Honors prefers-reduced-motion via CSS. */
export function IpAddressReveal({
  address,
  className,
}: {
  address: string
  className?: string
}) {
  const chars = useMemo(() => address.split(""), [address])

  return (
    <p
      className={cn(
        "break-all font-mono text-lg sm:text-xl tracking-tight text-foreground",
        className,
      )}
      aria-label={address}
    >
      {chars.map((ch, index) => (
        <span
          key={`${address}-${index}-${ch}`}
          aria-hidden="true"
          className="gmip-ip-char"
          style={
            {
              "--gmip-char-delay": `${Math.min(index, 24) * 16}ms`,
            } as CSSProperties
          }
        >
          {ch}
        </span>
      ))}
    </p>
  )
}
