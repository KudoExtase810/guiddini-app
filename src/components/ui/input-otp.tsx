import * as React from "react"
import { OTPInput, OTPInputContext } from "input-otp"

import { cn } from "@/lib/utils/index"
import { HugeiconsIcon } from "@hugeicons/react"
import { MinusSignIcon } from "@hugeicons/core-free-icons"

function InputOTP({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string
}) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn(
        "cn-input-otp flex items-center has-disabled:opacity-50",
        containerClassName
      )}
      spellCheck={false}
      inputMode="numeric"
      autoComplete="one-time-code"
      className={cn("disabled:cursor-not-allowed", className)}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  )
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  index: number
}) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}
  const filled = char != null && char !== ""

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      data-filled={filled}
      className={cn(
        "relative flex h-14 w-12 items-center justify-center rounded-2xl bg-card text-2xl font-semibold tabular-nums tracking-tight text-foreground shadow-[0_2px_8px_-2px_rgba(0,0,0,0.08),0_1px_2px_-1px_rgba(0,0,0,0.04)] transition-all duration-150 outline-none",
        "data-[filled=true]:shadow-[0_4px_14px_-4px_rgba(0,0,0,0.12),0_1px_2px_-1px_rgba(0,0,0,0.05)]",
        "data-[active=true]:z-10 data-[active=true]:scale-[1.04] data-[active=true]:ring-2 data-[active=true]:ring-primary data-[active=true]:shadow-[0_6px_20px_-6px_rgba(0,0,0,0.18),0_1px_2px_-1px_rgba(0,0,0,0.05)]",
        "aria-invalid:ring-2 aria-invalid:ring-destructive/60",
        className
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && !filled && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-6 w-0.5 animate-caret-blink rounded-full bg-primary duration-1000" />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator({ ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-separator"
      className="flex items-center px-1 text-muted-foreground/50 [&_svg:not([class*='size-'])]:size-4"
      role="separator"
      {...props}
    >
      <HugeiconsIcon icon={MinusSignIcon} strokeWidth={2} />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
