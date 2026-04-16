"use client"

import { useEffect, useMemo, useState } from "react"
import { Check } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { defaultWorkspaceSettings, settingsSections, settingsSummaryCards } from "@/lib/product-config"
import { readWorkspaceSettings, writeWorkspaceSettings } from "@/lib/product-storage"
import {
  EmptyStateCard,
  MetricCard,
  ProductGhostButton,
  ProductLabel,
  ProductReveal,
  ProductSelectField,
  ProductSectionHeader,
  ProductSurface,
} from "@/components/product/primitives"
import type { ApiErrorState, WorkspaceSettings } from "@/types/product"

export function SettingsView() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [state, setState] = useState<WorkspaceSettings>(defaultWorkspaceSettings)
  const [activeControl, setActiveControl] = useState<keyof WorkspaceSettings | null>(null)
  const [settingsError, setSettingsError] = useState<ApiErrorState | null>(null)
  const [baselineState, setBaselineState] = useState<WorkspaceSettings>(defaultWorkspaceSettings)

  useEffect(() => {
    try {
      const restoredState = readWorkspaceSettings()
      setState(restoredState)
      setBaselineState(restoredState)
    } catch {
      setState(defaultWorkspaceSettings)
      setBaselineState(defaultWorkspaceSettings)
      setSettingsError({
        title: "Settings could not be restored",
        message: "Local settings storage was unreadable. Defaults have been restored for this browser session.",
        retryLabel: "Dismiss",
      })
    }

    const timer = window.setTimeout(() => setIsLoading(false), 500)
    return () => window.clearTimeout(timer)
  }, [])

  const dynamicOverview = useMemo(
    () => settingsSummaryCards.map((item) => ({ ...item, value: item.getValue(state) })),
    [state],
  )

  const isDirty = JSON.stringify(state) !== JSON.stringify(baselineState)

  const toggleValue = (key: keyof WorkspaceSettings) => {
    const currentValue = state[key]
    if (typeof currentValue !== "boolean") return
    setActiveControl(key)
    setState((current) => ({ ...current, [key]: !currentValue }))
    window.setTimeout(() => setActiveControl(null), 260)
  }

  const updateSelectValue = (key: keyof WorkspaceSettings, nextValue: string) => {
    setState((current) => ({ ...current, [key]: nextValue }))
  }

  const handleSave = () => {
    setIsSaving(true)
    setSaveMessage(null)

    window.setTimeout(() => {
      try {
        writeWorkspaceSettings(state)
        setBaselineState(state)
        setSaveMessage("Saved locally in this browser. Backend persistence can replace this later.")
        setIsSaving(false)
      } catch {
        setSettingsError({
          title: "Settings could not be saved",
          message: "Browser storage is unavailable. The controls still work locally in memory.",
          retryLabel: "Dismiss",
        })
        setIsSaving(false)
      }
    }, 420)
  }

  return (
    <div className="space-y-6 pb-8">
      <ProductReveal>
        <ProductSectionHeader
          eyebrow="Settings"
          title="Workspace controls, ready for persistence."
          description="These controls are fully interactive in the frontend today, with clear defaults and save behavior that can be swapped for real backend persistence later."
        />
      </ProductReveal>

      <ProductReveal delay={0.04} className="grid gap-4 xl:grid-cols-3">
        {dynamicOverview.map((item) => (
          <MetricCard key={item.title} icon={item.icon} title={item.title} value={item.value} label={item.label} />
        ))}
      </ProductReveal>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_340px]">
        <div className="space-y-6">
          {settingsSections.map((group, index) => (
            <ProductReveal key={group.id} delay={0.08 + index * 0.04}>
              <ProductSurface className="p-5 sm:p-6" accent={group.accent} depth="medium">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-[1.25rem] border border-white/[0.08] bg-white/[0.04]">
                    <group.icon size={18} className="text-white/85" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-[1.35rem] font-semibold tracking-[-0.04em] text-white">{group.title}</h2>
                    <p className="mt-2 max-w-2xl text-sm leading-7 text-zinc-400">{group.description}</p>
                  </div>
                </div>

                <div className="mt-6 grid gap-3">
                  {group.items.map((item) => {
                    const value = state[item.key]
                    const isActive = activeControl === item.key

                    return (
                      <div
                        key={item.label}
                        className={`rounded-[1.2rem] border bg-white/[0.03] p-4 text-left transition-colors duration-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 ${
                          isActive
                            ? "border-cyan-300/28 bg-white/[0.06]"
                            : "border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.05]"
                        }`}
                      >
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-white">{item.label}</div>
                            <p className="mt-1 text-sm leading-6 text-zinc-500">{item.hint}</p>
                          </div>
                          {item.control === "toggle" ? (
                            <button
                              type="button"
                              onClick={() => toggleValue(item.key)}
                              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 rounded-full"
                            >
                              <ToggleChip value={Boolean(value)} />
                            </button>
                          ) : (
                            <div className="w-full lg:w-[240px]">
                              <ProductSelectField
                                value={String(value)}
                                onValueChange={(nextValue) => updateSelectValue(item.key, nextValue)}
                                options={item.options ?? []}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </ProductSurface>
            </ProductReveal>
          ))}
        </div>

        <ProductReveal delay={0.12} className="space-y-6">
          {isLoading ? (
            <ProductSurface className="p-5" accent="silver" depth="soft">
              <div className="space-y-4">
                <Skeleton className="h-4 w-28 rounded-full bg-white/[0.06]" />
                <Skeleton className="h-8 w-56 rounded-full bg-white/[0.05]" />
                <Skeleton className="h-20 w-full rounded-[1.2rem] bg-white/[0.05]" />
              </div>
            </ProductSurface>
          ) : settingsError ? (
            <EmptyStateCard
              title={settingsError.title}
              description={settingsError.message}
              cta={settingsError.retryLabel ?? "Dismiss"}
              eyebrow="Error state"
              note="Local settings"
              onCtaClick={() => setSettingsError(null)}
            />
          ) : null}

          <ProductSurface className="p-5" accent="blue" depth="soft">
            <ProductLabel>Provider contract</ProductLabel>
            <h3 className="mt-3 text-[1.2rem] font-semibold tracking-[-0.04em] text-white">Backend-managed model configuration</h3>
            <div className="mt-4 grid gap-3">
              <div className="flex items-center justify-between gap-3 rounded-[1.15rem] border border-white/[0.06] bg-white/[0.03] px-4 py-3">
                <div className="text-sm text-zinc-400">Provider</div>
                <div className="text-sm font-medium text-white">{state.provider.provider || "Unconfigured"}</div>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-[1.15rem] border border-white/[0.06] bg-white/[0.03] px-4 py-3">
                <div className="text-sm text-zinc-400">Model</div>
                <div className="text-sm font-medium text-white">{state.provider.model || "No model selected"}</div>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-[1.15rem] border border-white/[0.06] bg-white/[0.03] px-4 py-3">
                <div className="text-sm text-zinc-400">Credentials</div>
                <div className="text-sm font-medium text-white">{state.provider.apiKeyConfigured ? "Configured" : "Not configured"}</div>
              </div>
            </div>
            <p className="mt-4 text-sm leading-7 text-zinc-400">
              Provider credentials and model routing remain intentionally uneditable here until backend configuration and secure persistence are connected.
            </p>
          </ProductSurface>

          <ProductSurface className="p-5" accent="silver" depth="soft">
            <ProductLabel>Save state</ProductLabel>
            <h3 className="mt-3 text-[1.2rem] font-semibold tracking-[-0.04em] text-white">Local defaults, backend-ready contract</h3>
            <p className="mt-3 text-sm leading-7 text-zinc-400">
              These preferences already update in the browser and the layout is ready to accept persisted values, validation states, and permissions later.
            </p>
            <div className="mt-4 rounded-[1.2rem] border border-white/[0.06] bg-white/[0.03] p-4 text-sm text-zinc-400">
              {isDirty ? "You have unsaved changes in this session." : "No unsaved changes."}
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving || !isDirty}
                className="inline-flex h-11 items-center justify-center rounded-full bg-white px-4 text-sm font-medium text-[#091019] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save locally"}
              </button>
              <ProductGhostButton
                onClick={() => {
                  setState(defaultWorkspaceSettings)
                  setSaveMessage(null)
                }}
              >
                Reset defaults
              </ProductGhostButton>
            </div>
            {saveMessage ? (
              <div className="mt-4 rounded-[1rem] border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-sm text-zinc-400">
                {saveMessage}
              </div>
            ) : null}
          </ProductSurface>
        </ProductReveal>
      </div>
    </div>
  )
}

function ToggleChip({ value }: { value: boolean }) {
  return (
    <div
      className={`inline-flex items-center gap-3 rounded-full border px-4 py-2 text-sm font-medium ${
        value
          ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-100"
          : "border-white/[0.08] bg-white/[0.04] text-zinc-300"
      }`}
    >
      <span className={`flex h-5 w-9 items-center rounded-full px-0.5 ${value ? "bg-emerald-300/20" : "bg-white/[0.08]"}`}>
        <span
          className={`flex h-4 w-4 items-center justify-center rounded-full ${
            value ? "ml-auto bg-emerald-300 text-[#07110b]" : "bg-white/70 text-[#091019]"
          }`}
        >
          <Check size={11} />
        </span>
      </span>
      {value ? "On" : "Off"}
    </div>
  )
}
