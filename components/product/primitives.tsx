"use client"

import Link from "next/link"
import { ArrowLeft, ArrowRight, Sparkles, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { GlassPanel, Reveal, appleEase, motion } from "@/components/landing/motion"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function ProductSurface({
  className,
  children,
  accent = "white",
  depth = "medium",
}: {
  className?: string
  children: React.ReactNode
  accent?: "cyan" | "white" | "magenta" | "orange" | "green" | "blue" | "silver"
  depth?: "soft" | "medium" | "deep"
}) {
  const depthMap = {
    soft: "soft",
    medium: "medium",
    deep: "deep",
  } as const

  const accentClasses = {
    cyan: "before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_top,rgba(100,130,255,0.05),transparent_62%)]",
    white: "before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.035),transparent_62%)]",
    magenta: "before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_top,rgba(147,51,234,0.045),transparent_62%)]",
    orange: "before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_top,rgba(251,146,60,0.045),transparent_62%)]",
    green: "before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.045),transparent_62%)]",
    blue: "before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.045),transparent_62%)]",
    silver: "before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.04),transparent_64%)]",
  } as const

  return (
    <GlassPanel
      depth={depth === "deep" ? "medium" : depthMap[depth]}
      className={cn("rounded-[1.75rem]", accentClasses[accent], className)}
      hover={false}
    >
      <div className="relative">{children}</div>
    </GlassPanel>
  )
}

export function ProductSectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <div className="eyebrow">{eyebrow}</div>
        <h1 className="mt-4 text-[2.4rem] font-semibold leading-[0.95] tracking-[-0.055em] text-white md:text-[3.1rem]">
          {title}
        </h1>
        <p className="mt-4 max-w-xl text-[0.98rem] leading-7 tracking-[-0.015em] text-zinc-400">
          {description}
        </p>
      </div>
      {action}
    </div>
  )
}

export function ProductLabel({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return <div className={cn("eyebrow", className)}>{children}</div>
}

export function ProductPill({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value: string
}) {
  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-[12px] tracking-[-0.01em] text-zinc-300 backdrop-blur-sm">
      <Icon size={14} className="text-white/70" />
      <span className="text-zinc-500">{label}</span>
      <span className="font-medium text-white">{value}</span>
    </div>
  )
}

export function ProductGhostButton({
  children,
  className,
  ...props
}: {
  children: React.ReactNode
  className?: string
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={props.type ?? "button"}
      className={cn(
        "inline-flex h-11 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 text-sm font-medium text-white backdrop-blur-sm transition-all duration-700 hover:border-white/[0.12] hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      style={{ transitionTimingFunction: `cubic-bezier(${appleEase.join(",")})` }}
      {...props}
    >
      {children}
    </button>
  )
}

export function ProductSelectField({
  value,
  onValueChange,
  options,
  placeholder,
  className,
  contentClassName,
}: {
  value?: string
  onValueChange: (value: string) => void
  options: Array<{ label: string; value: string }>
  placeholder?: string
  className?: string
  contentClassName?: string
}) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger
        className={cn(
          "inline-flex h-11 w-full items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 text-sm font-medium text-white shadow-none backdrop-blur-sm transition-all duration-700 hover:border-white/[0.12] hover:bg-white/[0.05] focus-visible:ring-2 focus-visible:ring-white/20 data-[placeholder]:text-zinc-400 [&_svg]:text-zinc-500",
          className,
        )}
        style={{ transitionTimingFunction: `cubic-bezier(${appleEase.join(",")})` }}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent
        className={cn(
          "rounded-[1.2rem] border-white/[0.08] bg-[#0b1119]/95 text-zinc-100 shadow-[0_24px_80px_rgba(0,0,0,0.42)] backdrop-blur-2xl",
          contentClassName,
        )}
      >
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            className="rounded-[0.9rem] px-3 py-2 text-sm text-zinc-200 focus:bg-white/[0.08] focus:text-white"
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function ProductActionLink({
  href,
  label,
  direction = "right",
}: {
  href: string
  label: string
  direction?: "right" | "left"
}) {
  const Icon = direction === "left" ? ArrowLeft : ArrowRight

  return (
    <Link
      href={href}
      className="group inline-flex h-11 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-5 text-sm font-medium text-white backdrop-blur-sm transition-all duration-700 hover:border-white/[0.12] hover:bg-white/[0.05]"
      style={{ transitionTimingFunction: `cubic-bezier(${appleEase.join(",")})` }}
    >
      <Icon
        size={14}
        className={`transition-transform duration-700 ${
          direction === "left" ? "group-hover:-translate-x-[1px]" : "group-hover:translate-x-[1px]"
        }`}
        style={{ transitionTimingFunction: `cubic-bezier(${appleEase.join(",")})` }}
      />
      {label}
    </Link>
  )
}

export function MetricCard({
  icon: Icon,
  title,
  value,
  label,
}: {
  icon: LucideIcon
  title: string
  value: string
  label: string
}) {
  return (
    <ProductSurface className="p-5" accent="blue" depth="soft">
      <div className="flex items-start justify-between gap-4">
        <div>
          <ProductLabel className="text-[0.68rem]">{title}</ProductLabel>
          <div className="mt-5 text-[2rem] font-semibold tracking-[-0.055em] text-white">{value}</div>
          <div className="mt-2 max-w-[12rem] text-sm leading-6 text-zinc-400">{label}</div>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-[1.1rem] border border-white/[0.08] bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          <Icon size={18} className="text-white/85" />
        </div>
      </div>
    </ProductSurface>
  )
}

export function EmptyStateCard({
  title,
  description,
  cta,
  eyebrow = "Empty state",
  note,
  onCtaClick,
}: {
  title: string
  description: string
  cta: string
  eyebrow?: string
  note?: string
  onCtaClick?: () => void
}) {
  return (
    <ProductSurface className="overflow-hidden p-8 text-center" accent="silver" depth="soft">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: appleEase }}
        className="mx-auto flex max-w-md flex-col items-center"
      >
        <ProductLabel>{eyebrow}</ProductLabel>
        <div className="mt-5 flex h-14 w-14 items-center justify-center rounded-[1.4rem] border border-white/[0.08] bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          <Sparkles size={18} className="text-white/75" />
        </div>
        <h3 className="mt-5 text-xl font-semibold tracking-[-0.045em] text-white">{title}</h3>
        <p className="mt-3 text-sm leading-7 text-zinc-400">{description}</p>
        <ProductGhostButton className="mt-6 h-10 px-4 text-sm" onClick={onCtaClick}>
          {cta}
        </ProductGhostButton>
        {note ? (
          <div className="mt-4 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-zinc-400">
            {note}
          </div>
        ) : null}
      </motion.div>
    </ProductSurface>
  )
}

export function ProductReveal({
  className,
  children,
  delay = 0,
}: {
  className?: string
  children: React.ReactNode
  delay?: number
}) {
  return (
    <Reveal className={className} delay={delay}>
      {children}
    </Reveal>
  )
}
