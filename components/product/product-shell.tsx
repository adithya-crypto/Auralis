"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import {
  Bell,
  Command,
  FileText,
  FileUp,
  PanelLeft,
  Plus,
  Search,
  Sparkles,
} from "lucide-react"

import {
  AnimatePresence,
  GlassPanel,
  GlowLayer,
  motion,
  appleEase,
} from "@/components/landing/motion"
import { productNav } from "@/lib/product-config"
import { cn } from "@/lib/utils"
import { ProductGhostButton, ProductLabel } from "@/components/product/primitives"

export function ProductShell({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const activeThreadId = searchParams.get("thread")

  const isNavActive = (href: string) => {
    if (href === "/app") {
      return pathname === "/app"
    }

    if (href === "/app/library") {
      return pathname === "/app/library" || pathname.startsWith("/app/documents/")
    }

    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-transparent">
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 50% -8%, rgba(255,255,255,0.035) 0%, transparent 26%),
              radial-gradient(circle at top, rgba(100,130,255,0.04) 0%, transparent 34%),
              radial-gradient(circle at 82% 14%, rgba(147,51,234,0.018) 0%, transparent 28%),
              linear-gradient(180deg, rgba(255,255,255,0.018) 0%, transparent 18%, transparent 100%)
            `,
          }}
        />
        <GlowLayer
          className="-top-24 h-[40rem] w-[120%] -translate-x-[10%]"
          color="rgba(255,255,255,0.02)"
          intensity={0.6}
          animated={false}
        />
        <GlowLayer
          className="left-[-8%] top-[2%] h-[42rem] w-[56rem]"
          color="rgba(100,130,255,0.032)"
          intensity={0.52}
          animated={false}
        />
        <GlowLayer
          className="right-[-10%] top-[8%] h-[38rem] w-[50rem]"
          color="rgba(147,51,234,0.018)"
          intensity={0.4}
          animated={false}
        />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-[1760px] gap-4 px-4 py-4 sm:px-5 lg:gap-6 lg:px-8 xl:px-10">
        <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-[285px] shrink-0 lg:flex">
          <GlassPanel className="flex h-full w-full flex-col p-5" depth="soft" hover={false}>
            <Link href="/" className="flex items-center gap-3 rounded-[1.35rem] px-1 py-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-sm font-semibold text-[#091019] shadow-[0_0_38px_rgba(255,255,255,0.14)]">
                A
              </div>
              <div>
                <div className="text-[0.96rem] font-medium tracking-tight text-white">Auralis</div>
                <div className="text-[0.68rem] uppercase tracking-[0.2em] text-zinc-500">Private workspace</div>
              </div>
            </Link>

            <ProductGhostButton
              className="mt-8 h-12 justify-between rounded-[1.25rem] px-4"
              onClick={() => router.push("/app?new=1")}
            >
              <span className="inline-flex items-center gap-2">
                <Plus size={15} />
                New session
              </span>
              <Command size={14} className="text-zinc-500" />
            </ProductGhostButton>

            <div className="mt-8">
              <ProductLabel>Navigate</ProductLabel>
              <div className="mt-4 space-y-2">
                {productNav.map((item) => {
                  const active = isNavActive(item.href)

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center justify-between rounded-[1.15rem] border px-3 py-3 text-sm transition-colors duration-700",
                        active
                          ? "border-white/[0.08] bg-white/[0.05] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                          : "border-white/[0.05] bg-white/[0.02] text-zinc-400 hover:border-white/[0.07] hover:bg-white/[0.035] hover:text-white",
                      )}
                    >
                      <span>{item.label}</span>
                      {active ? <span className="h-2 w-2 rounded-full bg-white/80 shadow-[0_0_14px_rgba(255,255,255,0.22)]" /> : null}
                    </Link>
                  )
                })}
              </div>
              <div className="mt-4 space-y-2">
                {["Grounded answers", "Source-first citations", "Executive summaries"].map((item) => (
                  <div key={item} className="rounded-[1rem] border border-white/[0.05] bg-white/[0.02] px-3 py-2.5 text-[12px] tracking-[-0.01em] text-zinc-400">
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <ProductLabel>Recent sessions</ProductLabel>
              <div className="mt-4 rounded-[1.15rem] border border-white/[0.05] bg-white/[0.02] px-4 py-4">
                <div className="text-sm font-medium tracking-[-0.015em] text-white">No saved sessions yet</div>
                <div className="mt-1 text-[12px] leading-5 tracking-[-0.01em] text-zinc-500">
                  Session history will appear here once backend-backed thread persistence is connected.
                </div>
                {activeThreadId ? (
                  <button
                    type="button"
                    onClick={() => router.push("/app")}
                    className="mt-3 text-[12px] font-medium text-white/80 transition-colors duration-700 hover:text-white"
                  >
                    Return to the empty workspace
                  </button>
                ) : null}
              </div>
            </div>

            <div className="mt-auto rounded-[1.5rem] border border-white/[0.08] bg-white/[0.03] p-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.035] px-3 py-1 text-[11px] font-medium text-zinc-300">
                <Sparkles size={12} className="text-white/75" />
                Product shell
              </div>
              <p className="mt-4 text-sm leading-6 text-zinc-400">
                Navigation, document staging, and workspace settings stay in one calm surface while backend services are connected.
              </p>
              <Link
                href="/app/settings"
                className="mt-4 inline-flex h-10 items-center justify-center rounded-full border border-white/[0.08] bg-white px-4 text-sm font-medium text-[#091019] shadow-[0_10px_30px_rgba(255,255,255,0.08)]"
              >
                Workspace settings
              </Link>
            </div>
          </GlassPanel>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="mb-6 rounded-[1.6rem] border border-white/[0.06] bg-white/[0.02] px-4 py-4 shadow-[0_12px_36px_rgba(0,0,0,0.16)] backdrop-blur-xl sm:px-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 text-white">
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03] lg:hidden"
                  onClick={() => setIsMobileNavOpen((current) => !current)}
                  aria-label="Toggle product navigation"
                >
                  <PanelLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/app/library")}
                  className="flex items-center gap-3 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-sm text-zinc-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors duration-700 hover:bg-white/[0.05]"
                >
                  <Search size={15} />
                  Open library and filters
                </button>
                <div className="hidden items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-sm text-zinc-400 xl:inline-flex">
                  <FileText size={14} />
                  Backend connected
                </div>
              </div>

              <div className="flex items-center gap-3">
                <ProductGhostButton className="h-11 px-4" onClick={() => router.push("/app/library")}>
                  <FileUp size={15} />
                  Upload
                </ProductGhostButton>
                <button
                  type="button"
                  onClick={() => setShowNotifications((current) => !current)}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-white transition-colors duration-700 hover:bg-white/[0.05]"
                >
                  <Bell size={16} />
                </button>
              </div>
            </div>
            <AnimatePresence>
              {showNotifications ? (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.42, ease: appleEase }}
                  className="mt-4 rounded-[1.25rem] border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-sm text-zinc-400"
                >
                  No new alerts. Library and query data are live from the backend, while workspace preferences remain local to this browser.
                </motion.div>
              ) : null}
            </AnimatePresence>
          </header>

          <AnimatePresence>
            {isMobileNavOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.988 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.988 }}
                transition={{ duration: 0.56, ease: appleEase }}
                className="mb-6 lg:hidden"
              >
                <GlassPanel className="p-4" depth="soft" hover={false}>
                  <div className="space-y-4">
                    <div>
                      <ProductLabel>Navigate</ProductLabel>
                      <div className="mt-3 space-y-2">
                        {productNav.map((item) => {
                          const active = isNavActive(item.href)

                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setIsMobileNavOpen(false)}
                              className={cn(
                                "flex items-center justify-between rounded-[1.15rem] border px-3 py-3 text-sm transition-colors duration-700",
                                active
                                  ? "border-white/[0.08] bg-white/[0.05] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                                  : "border-white/[0.05] bg-white/[0.02] text-zinc-400 hover:border-white/[0.07] hover:bg-white/[0.035] hover:text-white",
                              )}
                            >
                              <span>{item.label}</span>
                              {active ? <span className="h-2 w-2 rounded-full bg-white/80 shadow-[0_0_14px_rgba(255,255,255,0.22)]" /> : null}
                            </Link>
                          )
                        })}
                      </div>
                    </div>

                    <div>
                      <ProductLabel>Recent sessions</ProductLabel>
                      <div className="mt-3 rounded-[1rem] border border-white/[0.05] bg-white/[0.02] px-3 py-3 text-[12px] leading-5 tracking-[-0.01em] text-zinc-500">
                        No saved sessions yet. Persistent history will appear here after backend thread storage is added.
                      </div>
                    </div>
                  </div>
                </GlassPanel>
              </motion.div>
            )}
          </AnimatePresence>

          <main>{children}</main>
        </div>
      </div>
    </div>
  )
}
