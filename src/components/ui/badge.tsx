"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "success" | "warning" | "error"
}

const variants = {
  default: "border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface-variant",
  secondary: "border-dark-secondary-container bg-dark-secondary-container text-dark-on-secondary-container",
  success: "border-success bg-success-container text-on-success-container",
  warning: "border-warning bg-warning-container text-on-warning-container",
  error: "border-error bg-error-container text-on-error-container",
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(({ className, variant = "default", ...props }, ref) => (
  <div
    ref={ref}
    className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 font-label text-label-md", variants[variant], className)}
    {...props}
  />
))
Badge.displayName = "Badge"

export { Badge }
