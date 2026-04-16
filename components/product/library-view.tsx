"use client"

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import { ChevronDown, Filter, Search, UploadCloud } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { libraryCollectionOptions, libraryStatusOptions } from "@/lib/product-config"
import { clearUploadedItems, readUploadedItems, writeUploadedItems } from "@/lib/product-storage"
import {
  EmptyStateCard,
  MetricCard,
  ProductActionLink,
  ProductGhostButton,
  ProductLabel,
  ProductSelectField,
  ProductReveal,
  ProductSectionHeader,
  ProductSurface,
} from "@/components/product/primitives"
import type { ApiErrorState, UploadItem } from "@/types/product"

const statusStyles = {
  staged: "border-white/15 bg-white/[0.08] text-white",
  uploading: "border-cyan-400/20 bg-cyan-400/10 text-cyan-100",
  processing: "border-cyan-400/20 bg-cyan-400/10 text-cyan-100",
  indexed: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
  failed: "border-rose-400/20 bg-rose-400/10 text-rose-200",
} as const

export function LibraryView() {
  const [query, setQuery] = useState("")
  const [collectionValue, setCollectionValue] = useState<string>(libraryCollectionOptions[0].value)
  const [statusValue, setStatusValue] = useState<string>(libraryStatusOptions[0].value)
  const [isReady, setIsReady] = useState(false)
  const [isFiltering, setIsFiltering] = useState(false)
  const [documents, setDocuments] = useState<UploadItem[]>([])
  const [libraryError, setLibraryError] = useState<ApiErrorState | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    try {
      setDocuments(readUploadedItems())
    } catch {
      setLibraryError({
        title: "Upload state unavailable",
        message: "Local upload state could not be restored in this browser. Clear the queue or select files again.",
        retryLabel: "Clear local state",
      })
    }

    const timer = window.setTimeout(() => setIsReady(true), 500)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    writeUploadedItems(documents)
  }, [documents])

  useEffect(() => {
    if (!isReady) return
    setIsFiltering(true)
    const timer = window.setTimeout(() => setIsFiltering(false), 180)
    return () => window.clearTimeout(timer)
  }, [query, collectionValue, statusValue, isReady])

  const filteredDocuments = useMemo(() => {
    if (!documents.length) return []

    return documents.filter((document) => {
      const queryText = `${document.name} ${document.collection} ${document.type} ${document.status}`.toLowerCase()
      const matchesQuery = query.trim() ? queryText.includes(query.trim().toLowerCase()) : true
      const selectedCollection = libraryCollectionOptions.find((option) => option.value === collectionValue)
      const matchesCollection = collectionValue === "all" ? true : document.collection === selectedCollection?.label
      const matchesStatus = statusValue === "all" ? true : document.status === statusValue

      return matchesQuery && matchesCollection && matchesStatus
    })
  }, [collectionValue, documents, query, statusValue])

  const overview = useMemo(() => {
    const staged = documents.filter((document) => document.status === "staged").length
    const processing = documents.filter((document) => document.status === "processing" || document.status === "uploading").length
    const collections = new Set(documents.map((document) => document.collection)).size
    const readiness = documents.length ? "Ready" : "Waiting"

    return [
      { title: "Files staged", value: `${staged}`, label: "local upload queue", icon: UploadCloud },
      { title: "Pending", value: `${processing}`, label: "awaiting backend ingestion", icon: Filter },
      { title: "Collections", value: `${collections}`, label: "derived from local state", icon: Search },
      { title: "Backend readiness", value: readiness, label: "frontend shell complete", icon: ChevronDown },
    ]
  }, [documents])

  const hasNoResults = documents.length > 0 && !isFiltering && filteredDocuments.length === 0

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    if (!files.length) return

    const uploaded = files.map((file, index) => {
      const extension = file.name.split(".").pop()?.toUpperCase() ?? "FILE"
      return {
        id: `${file.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}-${index}`,
        name: file.name,
        type: extension,
        size: file.size,
        sizeLabel: `${(file.size / 1024 / 1024 || 0.2).toFixed(1)} MB`,
        addedAt: new Date().toISOString(),
        status: "staged" as const,
        source: "local-upload" as const,
        collection: collectionValue !== "all" ? libraryCollectionOptions.find((option) => option.value === collectionValue)?.label ?? "General" : "General",
      }
    })

    setDocuments((current) => [...uploaded, ...current])
    event.target.value = ""
  }

  return (
    <div className="space-y-6 pb-8">
      <ProductReveal>
        <ProductSectionHeader
          eyebrow="Library"
          title="A quiet document intake surface, ready for real ingestion."
          description="The library keeps its upload flow, filtering controls, and routing, but stays intentionally empty until backend-backed documents become available."
          action={<ProductActionLink href="/app" label="Back to workspace" direction="left" />}
        />
      </ProductReveal>

      <ProductReveal delay={0.04} className="grid gap-4 xl:grid-cols-4">
        {overview.map((item) => (
          <MetricCard key={item.title} icon={item.icon} title={item.title} value={item.value} label={item.label} />
        ))}
      </ProductReveal>

      <ProductReveal delay={0.08}>
        <ProductSurface className="overflow-hidden p-0" accent="cyan" depth="deep">
          <div className="grid gap-0 lg:grid-cols-[minmax(0,1.3fr)_420px]">
            <div className="border-b border-white/[0.06] p-6 lg:border-r lg:border-b-0 lg:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-zinc-300">
                <UploadCloud size={12} className="text-cyan-200" />
                Local staging
              </div>
              <h2 className="mt-5 max-w-2xl text-[2rem] font-semibold tracking-[-0.05em] text-white">
                Select files now, connect processing later.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400">
                Selected files are kept in local frontend state so the shell, filters, and routing remain usable without pretending that indexing already exists.
              </p>
            </div>
            <div className="p-6 lg:p-8">
              <input ref={inputRef} type="file" multiple className="hidden" onChange={handleUpload} />
              <div className="rounded-[1.8rem] border border-dashed border-white/[0.12] bg-[linear-gradient(180deg,rgba(255,255,255,0.045),rgba(255,255,255,0.02))] px-6 py-10 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.5rem] border border-white/[0.08] bg-white/[0.05]">
                  <UploadCloud size={22} className="text-white/85" />
                </div>
                <div className="mt-5 text-lg font-medium tracking-[-0.03em] text-white">Browse files to stage them locally</div>
                <p className="mt-2 text-sm text-zinc-500">Selected files are staged locally only. Drag and drop is not connected yet, and no backend upload or indexing is implied.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    className="inline-flex h-11 items-center justify-center rounded-full bg-white px-5 text-sm font-medium text-[#091019] shadow-[0_10px_30px_rgba(255,255,255,0.08)]"
                    onClick={() => inputRef.current?.click()}
                  >
                    Select files
                  </button>
                  <ProductGhostButton onClick={() => setDocuments([])}>Clear queue</ProductGhostButton>
                </div>
              </div>
            </div>
          </div>
        </ProductSurface>
      </ProductReveal>

      <ProductReveal delay={0.12}>
        <ProductSurface className="p-4 sm:p-5" accent="silver" depth="soft">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <label className="flex min-w-0 items-center gap-3 rounded-full border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-zinc-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <Search size={15} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search staged files by name, type, or collection"
                className="w-full bg-transparent outline-none placeholder:text-zinc-500"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <div className="min-w-[190px]">
                <ProductSelectField
                  value={collectionValue}
                  onValueChange={setCollectionValue}
                  options={[...libraryCollectionOptions]}
                />
              </div>
              <div className="min-w-[170px]">
                <ProductSelectField
                  value={statusValue}
                  onValueChange={setStatusValue}
                  options={[...libraryStatusOptions]}
                />
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {libraryCollectionOptions.slice(1).map((collection) => {
              const active = collectionValue === collection.value
              return (
                <button
                  key={collection.value}
                  type="button"
                  onClick={() => setCollectionValue(collection.value)}
                  className={`rounded-full border px-3 py-2 text-[12px] tracking-[-0.01em] transition-colors duration-700 ${
                    active
                      ? "border-cyan-300/30 bg-cyan-400/12 text-cyan-100"
                      : "border-white/[0.08] bg-white/[0.04] text-zinc-400 hover:border-white/[0.12] hover:text-white"
                  }`}
                >
                  {collection.label}
                </button>
              )
            })}
          </div>
        </ProductSurface>
      </ProductReveal>

      <ProductReveal delay={0.16}>
        {isFiltering || !isReady ? (
          <div className="grid gap-4">
            {[0, 1, 2].map((item) => (
              <ProductSurface key={item} className="p-5" accent="blue" depth="medium">
                <div className="space-y-4">
                  <Skeleton className="h-5 w-56 rounded-full bg-white/[0.06]" />
                  <Skeleton className="h-16 w-full rounded-[1.2rem] bg-white/[0.05]" />
                  <div className="grid grid-cols-2 gap-3 lg:w-[320px]">
                    {[0, 1, 2, 3].map((meta) => (
                      <Skeleton key={meta} className="h-16 rounded-[1.1rem] bg-white/[0.05]" />
                    ))}
                  </div>
                </div>
              </ProductSurface>
            ))}
          </div>
        ) : libraryError ? (
          <EmptyStateCard
            title={libraryError.title}
            description={libraryError.message}
            cta={libraryError.retryLabel ?? "Clear local state"}
            eyebrow="Error state"
            note="Browser storage"
            onCtaClick={() => {
              clearUploadedItems()
              setDocuments([])
              setLibraryError(null)
            }}
          />
        ) : documents.length === 0 ? (
          <EmptyStateCard
            title="No documents staged yet"
            description="This library is intentionally empty until files are selected or a backend data source is connected."
            cta="Select files"
            eyebrow="Library empty"
            note="No backend data"
            onCtaClick={() => inputRef.current?.click()}
          />
        ) : hasNoResults ? (
          <EmptyStateCard
            title="No documents match the current filters"
            description="Try broadening the search or resetting the collection and status filters."
            cta="Reset filters"
            eyebrow="No results"
            onCtaClick={() => {
              setQuery("")
              setCollectionValue(libraryCollectionOptions[0].value)
              setStatusValue(libraryStatusOptions[0].value)
            }}
          />
        ) : (
          <div className="grid gap-4">
            {filteredDocuments.map((document) => (
              <Link
                key={document.id}
                href={`/app/documents/${document.id}`}
                className="rounded-[1.75rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
              >
                <ProductSurface className="p-5 transition-colors duration-700 hover:bg-white/[0.025]" accent="blue" depth="medium">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-[1.18rem] font-semibold tracking-[-0.04em] text-white">{document.name}</h3>
                        <div className={`rounded-full border px-3 py-1 text-[11px] font-medium capitalize ${statusStyles[document.status]}`}>
                          {document.status}
                        </div>
                      </div>
                      <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400">
                        This file is staged in the browser for future ingestion. Metadata and routing are real; extracted content is not available yet.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm lg:w-[320px]">
                      <Meta label="Type" value={document.type} />
                      <Meta label="Source" value="Local upload" />
                      <Meta label="Collection" value={document.collection} />
                      <Meta label="Status" value={document.status} />
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-4 text-[12px] text-zinc-500">
                    <span>{formatRelativeTime(document.addedAt)}</span>
                    <span>{document.sizeLabel}</span>
                  </div>
                </ProductSurface>
              </Link>
            ))}
          </div>
        )}
      </ProductReveal>
    </div>
  )
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.1rem] border border-white/[0.06] bg-white/[0.03] px-3 py-3">
      <ProductLabel className="text-[0.62rem]">{label}</ProductLabel>
      <div className="mt-2 text-sm font-medium text-white">{value}</div>
    </div>
  )
}

function formatRelativeTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Added recently"

  const minutes = Math.max(1, Math.round((Date.now() - date.getTime()) / 60000))
  if (minutes < 60) return `Added ${minutes}m ago`

  const hours = Math.round(minutes / 60)
  if (hours < 24) return `Added ${hours}h ago`

  return `Added ${Math.round(hours / 24)}d ago`
}
