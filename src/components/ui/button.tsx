"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "default" | "outline" | "ghost"
  size?: "default" | "sm" | "lg"
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "default", asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-gutter-sm text-dark-on-surface font-label transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      />
    )
  },
)
Button.displayName = "Button"

const variants = {
  primary: "px-gutter-md py-2.5 rounded bg-electric text-on-electric hover:bg-navy focus-visible:ring-electric",
  secondary: "px-gutter-md py-2 rounded bg-dark-surface-container-lowest text-dark-on-surface border border-dark-outline-variant hover:bg-dark-surface-container-low focus-visible:ring-electric",
  default: "px-gutter-md py-2.5 rounded bg-electric text-on-electric hover:bg-navy focus-visible:ring-electric",
  outline: "px-gutter-md py-2 rounded bg-dark-surface-container-lowest text-dark-on-surface border border-dark-outline-variant hover:bg-dark-surface-container-low focus-visible:ring-electric",
  ghost: "px-gutter-md py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low focus-visible:ring-electric",
}

const sizes = {
  default: "text-label-lg",
  sm: "text-label-md px-gutter-sm py-1.5",
  lg: "text-label-lg px-gutter-lg py-3",
}

export { Button }
