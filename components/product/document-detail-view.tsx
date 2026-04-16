"use client"

import { useEffect, useMemo, useState } from "react"
import { AlertCircle, Clock3, FileCheck2, UploadCloud } from "lucide-react"
import { useRouter } from "next/navigation"

import { readUploadedItems } from "@/lib/product-storage"
import {
  EmptyStateCard,
  ProductActionLink,
  ProductLabel,
  ProductReveal,
  ProductSectionHeader,
  ProductSurface,
} from "@/components/product/primitives"
import type { ApiErrorState, UploadItem } from "@/types/product"

export function DocumentDetailView({ id }: { id: string }) {
  const router = useRouter()
  const [uploadedDocuments, setUploadedDocuments] = useState<UploadItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [documentError, setDocumentError] = useState<ApiErrorState | null>(null)
  const [shareNotice, setShareNotice] = useState<string | null>(null)

  useEffect(() => {
    try {
      setUploadedDocuments(readUploadedItems())
    } catch {
      setDocumentError({
        title: "Document state unavailable",
        message: "The local document queue could not be restored in this browser session.",
        retryLabel: "Back to library",
      })
    }

    const timer = window.setTimeout(() => setIsLoading(false), 360)
    return () => window.clearTimeout(timer)
  }, [])

  const document = useMemo(() => uploadedDocuments.find((item) => item.id === id) ?? null, [id, uploadedDocuments])

  if (isLoading) {
    return (
      <div className="space-y-6 pb-8">
        <ProductReveal>
          <ProductSectionHeader
            eyebrow="Document detail"
            title="Loading document shell"
            description="Preparing the frontend detail surface."
            action={<ProductActionLink href="/app/library" label="Back to library" direction="left" />}
          />
        </ProductReveal>
        <ProductSurface className="p-6" accent="silver" depth="soft">
          <div className="space-y-3">
            <div className="h-5 w-40 rounded-full bg-white/[0.06]" />
            <div className="h-24 rounded-[1.5rem] bg-white/[0.04]" />
          </div>
        </ProductSurface>
      </div>
    )
  }

  if (documentError) {
    return (
      <div className="space-y-6 pb-8">
        <ProductReveal>
          <ProductSectionHeader
            eyebrow="Document detail"
            title={documentError.title}
            description={documentError.message}
            action={<ProductActionLink href="/app/library" label="Back to library" direction="left" />}
          />
        </ProductReveal>
        <EmptyStateCard
          title={documentError.title}
          description={documentError.message}
          cta={documentError.retryLabel ?? "Back to library"}
          eyebrow="Error state"
          note="Browser storage"
          onCtaClick={() => router.push("/app/library")}
        />
      </div>
    )
  }

  if (!document) {
    return (
      <div className="space-y-6 pb-8">
        <ProductReveal>
          <ProductSectionHeader
            eyebrow="Document detail"
            title="Document not available"
            description="This route is stable, but no backend-backed document payload exists for the requested id yet."
            action={<ProductActionLink href="/app/library" label="Back to library" direction="left" />}
          />
        </ProductReveal>
        <EmptyStateCard
          title="This document is unavailable"
          description="Open the library to stage a local file, or connect backend document data later to populate this page."
          cta="Open library"
          eyebrow="Unavailable state"
          note="No backend document data"
          onCtaClick={() => router.push("/app/library")}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-8">
      <ProductReveal>
        <ProductSectionHeader
          eyebrow="Document detail"
          title={document.name}
          description="This detail page is ready for real document payloads. Until backend extraction is connected, it shows only truthful local upload metadata and availability state."
          action={<ProductActionLink href="/app/library" label="Back to library" direction="left" />}
        />
      </ProductReveal>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_380px]">
        <ProductReveal delay={0.04}>
          <ProductSurface className="p-5 sm:p-6" accent="cyan" depth="deep">
            <div className="flex items-center justify-between gap-3">
              <div>
                <ProductLabel>Availability</ProductLabel>
                <h2 className="mt-3 text-[1.4rem] font-semibold tracking-[-0.045em] text-white">Content not loaded yet</h2>
              </div>
              <div className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-zinc-400">
                {document.sizeLabel}
              </div>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-[180px_minmax(0,1fr)]">
              <div className="space-y-3">
                {[
                  { label: "Source", value: "Local upload" },
                  { label: "Status", value: "Awaiting backend ingestion" },
                  { label: "Collection", value: document.collection },
                ].map((page) => (
                  <div
                    key={page.label}
                    className="rounded-[1.25rem] border border-white/[0.06] bg-white/[0.03] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                  >
                    <ProductLabel className="text-[0.62rem]">{page.label}</ProductLabel>
                    <div className="mt-2 text-sm font-medium text-white">{page.value}</div>
                  </div>
                ))}
              </div>

              <div className="rounded-[1.8rem] border border-white/[0.06] bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] p-5 sm:p-7">
                <div className="rounded-[1.45rem] border border-white/[0.08] bg-[linear-gradient(180deg,rgba(8,10,14,0.66),rgba(8,10,14,0.28))] px-6 py-7 text-white shadow-[0_24px_64px_rgba(0,0,0,0.24)]">
                  <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                    <div>
                      <div className="text-[0.72rem] uppercase tracking-[0.18em] text-zinc-500">Extraction state</div>
                      <div className="mt-2 text-[1.45rem] font-semibold tracking-[-0.05em]">Awaiting content payload</div>
                    </div>
                    <div className="rounded-full border border-white/[0.08] px-3 py-1 text-[11px] font-medium text-zinc-400">
                      {document.type}
                    </div>
                  </div>
                  <div className="mt-5 space-y-4 text-[15px] leading-8 text-zinc-300">
                    <p>No extracted pages, summary, or citations are rendered yet because document processing is not connected.</p>
                    <p>
                      This surface is intentionally reserved for future backend output such as parsed metadata, sections, preview text, embeddings status, and source anchors.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </ProductSurface>
        </ProductReveal>

        <ProductReveal delay={0.1} className="space-y-6">
          <ProductSurface className="p-5" accent="blue" depth="medium">
            <ProductLabel>Metadata</ProductLabel>
            <div className="mt-4 grid gap-3">
              {[
                { label: "Filename", value: document.name },
                { label: "Type", value: document.type },
                { label: "Collection", value: document.collection },
                { label: "Added", value: new Date(document.addedAt).toLocaleString() },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 rounded-[1.15rem] border border-white/[0.06] bg-white/[0.03] px-4 py-3"
                >
                  <div className="text-sm text-zinc-400">{item.label}</div>
                  <div className="text-sm font-medium text-white">{item.value}</div>
                </div>
              ))}
            </div>
          </ProductSurface>

          <ProductSurface className="p-5" accent="magenta" depth="soft">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04]">
                <UploadCloud size={16} className="text-cyan-200" />
              </div>
              <div>
                <ProductLabel>Content state</ProductLabel>
                <div className="mt-1 text-lg font-semibold tracking-[-0.04em] text-white">No generated summary yet</div>
              </div>
            </div>
            <p className="mt-4 text-sm leading-7 text-zinc-300">
              Summary generation will appear here once the backend can parse the document and return a trustworthy structured response.
            </p>
          </ProductSurface>

          <ProductSurface className="p-5" accent="green" depth="soft">
            <ProductLabel>Processing readiness</ProductLabel>
            <div className="mt-4 space-y-3">
              {[
                { label: "Upload staging", value: "Complete", icon: FileCheck2 },
                { label: "Backend ingestion", value: "Not connected", icon: AlertCircle },
                { label: "Extraction", value: "Unavailable", icon: Clock3 },
                { label: "Citations", value: "Unavailable", icon: AlertCircle },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 rounded-[1.15rem] border border-white/[0.06] bg-white/[0.03] px-4 py-3"
                >
                  <div className="inline-flex items-center gap-3 text-sm text-zinc-300">
                    <item.icon size={16} className="text-emerald-200" />
                    {item.label}
                  </div>
                  <div className="text-sm font-medium text-white">{item.value}</div>
                </div>
              ))}
            </div>
          </ProductSurface>

          <ProductSurface className="p-5" accent="silver" depth="soft">
            <ProductLabel>Actions</ProductLabel>
            <div className="mt-4 grid gap-3">
              <button
                type="button"
                onClick={() => router.push("/app/library")}
                className="inline-flex h-11 items-center justify-center rounded-full bg-white px-4 text-sm font-medium text-[#091019]"
              >
                Back to library
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.href)
                    setShareNotice("Document route copied for this browser session.")
                  } catch {
                    setShareNotice("Clipboard access is unavailable in this browser session.")
                  }
                }}
                className="inline-flex h-11 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] px-4 text-sm font-medium text-white"
              >
                Copy route
              </button>
            </div>
            {shareNotice ? (
              <div className="mt-4 rounded-[1rem] border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-sm text-zinc-400">
                {shareNotice}
              </div>
            ) : null}
            <div className="mt-4 rounded-[1.2rem] border border-white/[0.06] bg-white/[0.03] p-4 text-sm leading-6 text-zinc-400">
              <div className="inline-flex items-center gap-2 text-white">
                <FileCheck2 size={15} className="text-cyan-200" />
                Backend-ready surface
              </div>
              <p className="mt-2">
                The route, metadata layout, and action pattern are live now. Parsed content and workflow actions can be layered in later without redesign.
              </p>
            </div>
          </ProductSurface>
        </ProductReveal>
      </div>
    </div>
  )
}
