"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface CardElevatedProps extends React.HTMLAttributes<HTMLDivElement> {}

// Card untuk KPI / statistik (elevated variant per design)
const CardElevated = React.forwardRef<HTMLDivElement, CardElevatedProps>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "h-full p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col justify-between gap-gutter-sm",
      className,
    )}
    {...props}
  />
))
CardElevated.displayName = "CardElevated"

export { CardElevated }
