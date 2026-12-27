"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

const Card = React.forwardRef<HTMLDivElement, CardProps>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant", className)} {...props} />
))
Card.displayName = "Card"

interface CardInteractiveProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  asChild?: boolean
}

const CardInteractive = React.forwardRef<HTMLAnchorElement, CardInteractiveProps>(
  ({ className, href, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "a"
    return (
      <Comp
        ref={ref}
        href={href}
        className={cn(
          "rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant hover:border-electric hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change flex flex-col overflow-hidden",
          className,
        )}
        {...props}
      />
    )
  },
)
CardInteractive.displayName = "CardInteractive"

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}
const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex flex-col gap-gutter-xs p-gutter-lg", className)} {...props} />
))
CardHeader.displayName = "CardHeader"

interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}
const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-gutter-lg pt-gutter-sm border-t border-dark-outline-variant", className)} {...props} />
))
CardContent.displayName = "CardContent"

interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}
const CardFooter = React.forwardRef<HTMLDivElement, CardFooterProps>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex items-center justify-between p-gutter-lg pt-gutter-sm border-t border-dark-outline-variant", className)} {...props} />
))
CardFooter.displayName = "CardFooter"

interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}
const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(({ className, ...props }, ref) => (
  <h3 ref={ref} className={cn("font-headline text-title-lg text-dark-on-surface", className)} {...props} />
))
CardTitle.displayName = "CardTitle"

interface CardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}
const CardDescription = React.forwardRef<HTMLParagraphElement, CardDescriptionProps>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("font-body text-body-md text-dark-on-surface-variant", className)} {...props} />
))
CardDescription.displayName = "CardDescription"

export { Card, CardInteractive, CardHeader, CardContent, CardFooter, CardTitle, CardDescription }
