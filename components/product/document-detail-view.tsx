"use client"

import { useEffect, useState } from "react"
import { AlertCircle, CheckCircle2, Clock3, DatabaseZap, FileCheck2, UploadCloud } from "lucide-react"
import { useRouter } from "next/navigation"

import { fetchDocumentDetail, ingestDocument } from "@/lib/auralis-api"
import { EmptyStateCard, ProductActionLink, ProductLabel, ProductReveal, ProductSectionHeader, ProductSurface } from "@/components/product/primitives"
import type { ApiErrorState, DocumentDetail } from "@/types/product"

export function DocumentDetailView({ id }: { id: string }) {
  const router = useRouter()
  const [document, setDocument] = useState<DocumentDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isIngesting, setIsIngesting] = useState(false)
  const [documentError, setDocumentError] = useState<ApiErrorState | null>(null)
  const [shareNotice, setShareNotice] = useState<string | null>(null)

  useEffect(() => {
    void loadDocument()
  }, [id])

  async function loadDocument() {
    setIsLoading(true)
    setDocumentError(null)

    try {
      const nextDocument = await fetchDocumentDetail(id)
      setDocument(nextDocument)
    } catch (error) {
      setDocumentError({
        title: "Document unavailable",
        message: error instanceof Error ? error.message : "The backend document detail could not be loaded.",
        retryLabel: "Back to library",
      })
    } finally {
      setIsLoading(false)
    }
  }

  async function handleIngest() {
    setIsIngesting(true)
    setDocumentError(null)

    try {
      const nextDocument = await ingestDocument(id)
      setDocument(nextDocument)
    } catch (error) {
      setDocumentError({
        title: "Ingestion failed",
        message: error instanceof Error ? error.message : "The document could not be ingested.",
        retryLabel: "Retry ingest",
      })
    } finally {
      setIsIngesting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6 pb-8">
        <ProductReveal>
          <ProductSectionHeader
            eyebrow="Document detail"
            title="Loading document shell"
            description="Fetching the latest backend metadata for this document."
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

  if (documentError && !document) {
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
          note="Backend documents API"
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
            description="This document could not be found in the backend library."
            action={<ProductActionLink href="/app/library" label="Back to library" direction="left" />}
          />
        </ProductReveal>
        <EmptyStateCard
          title="This document is unavailable"
          description="Open the library to upload or select a different document."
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
          title={document.filename}
          description="This surface now reflects the live backend record, including ingestion state, page count, chunk count, and index readiness."
          action={<ProductActionLink href="/app/library" label="Back to library" direction="left" />}
        />
      </ProductReveal>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_380px]">
        <ProductReveal delay={0.04}>
          <ProductSurface className="p-5 sm:p-6" accent="cyan" depth="deep">
            <div className="flex items-center justify-between gap-3">
              <div>
                <ProductLabel>Availability</ProductLabel>
                <h2 className="mt-3 text-[1.4rem] font-semibold tracking-[-0.045em] text-white">{getAvailabilityTitle(document)}</h2>
              </div>
              <div className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-zinc-400">
                {document.sizeLabel}
              </div>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-[180px_minmax(0,1fr)]">
              <div className="space-y-3">
                {[
                  { label: "Source", value: "Backend API" },
                  { label: "Status", value: document.status },
                  { label: "Pages", value: document.pageCount ? `${document.pageCount}` : "Pending" },
                ].map((page) => (
                  <div
                    key={page.label}
                    className="rounded-[1.25rem] border border-white/[0.06] bg-white/[0.03] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                  >
                    <ProductLabel className="text-[0.62rem]">{page.label}</ProductLabel>
                    <div className="mt-2 text-sm font-medium capitalize text-white">{page.value}</div>
                  </div>
                ))}
              </div>

              <div className="rounded-[1.8rem] border border-white/[0.06] bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] p-5 sm:p-7">
                <div className="rounded-[1.45rem] border border-white/[0.08] bg-[linear-gradient(180deg,rgba(8,10,14,0.66),rgba(8,10,14,0.28))] px-6 py-7 text-white shadow-[0_24px_64px_rgba(0,0,0,0.24)]">
                  <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                    <div>
                      <div className="text-[0.72rem] uppercase tracking-[0.18em] text-zinc-500">Extraction state</div>
                      <div className="mt-2 text-[1.45rem] font-semibold tracking-[-0.05em]">{getExtractionTitle(document)}</div>
                    </div>
                    <div className="rounded-full border border-white/[0.08] px-3 py-1 text-[11px] font-medium text-zinc-400">
                      {document.type}
                    </div>
                  </div>
                  <div className="mt-5 space-y-4 text-[15px] leading-8 text-zinc-300">
                    <p>{getExtractionDescription(document)}</p>
                    <p>
                      Storage path, checksum, page count, and chunk count are all coming directly from the backend document record rather than local browser state.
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
                { label: "Filename", value: document.filename },
                { label: "Type", value: document.type },
                { label: "Uploaded", value: new Date(document.createdAt).toLocaleString() },
                { label: "Updated", value: new Date(document.updatedAt).toLocaleString() },
                { label: "Page count", value: document.pageCount ? `${document.pageCount}` : "Pending" },
                { label: "Chunk count", value: typeof document.chunkCount === "number" ? `${document.chunkCount}` : "Pending" },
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
                <ProductLabel>Indexing state</ProductLabel>
                <div className="mt-1 text-lg font-semibold tracking-[-0.04em] text-white capitalize">{document.status}</div>
              </div>
            </div>
            <p className="mt-4 text-sm leading-7 text-zinc-300">
              {document.errorMessage
                ? `Latest backend error: ${document.errorMessage}`
                : document.processedAt
                  ? `This document was last processed on ${new Date(document.processedAt).toLocaleString()}.`
                  : "This document has not completed ingestion yet."}
            </p>
          </ProductSurface>

          <ProductSurface className="p-5" accent="green" depth="soft">
            <ProductLabel>Processing readiness</ProductLabel>
            <div className="mt-4 space-y-3">
              {[
                { label: "Upload", value: "Complete", icon: FileCheck2 },
                { label: "Ingestion", value: document.status === "processing" ? "In progress" : document.status === "ready" ? "Complete" : "Pending", icon: Clock3 },
                { label: "Extraction", value: document.pageCount ? "Available" : "Pending", icon: DatabaseZap },
                { label: "Queryable", value: document.status === "ready" ? "Ready" : "Unavailable", icon: document.status === "ready" ? CheckCircle2 : AlertCircle },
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
              {document.status !== "ready" ? (
                <button
                  type="button"
                  onClick={() => void handleIngest()}
                  disabled={isIngesting}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] px-4 text-sm font-medium text-white disabled:opacity-60"
                >
                  {isIngesting ? "Ingesting..." : document.status === "failed" ? "Retry ingest" : "Run ingestion"}
                </button>
              ) : null}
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
            {documentError ? (
              <div className="mt-4 rounded-[1rem] border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {documentError.message}
              </div>
            ) : null}
          </ProductSurface>
        </ProductReveal>
      </div>
    </div>
  )
}

function getAvailabilityTitle(document: DocumentDetail) {
  if (document.status === "ready") return "Indexed and ready for grounded queries"
  if (document.status === "processing") return "Currently ingesting into the retrieval index"
  if (document.status === "failed") return "Ingestion failed and needs a retry"
  return "Uploaded and waiting for indexing"
}

function getExtractionTitle(document: DocumentDetail) {
  if (document.status === "ready") return "Indexed content available"
  if (document.status === "processing") return "Extraction in progress"
  if (document.status === "failed") return "Extraction failed"
  return "Awaiting backend ingestion"
}

function getExtractionDescription(document: DocumentDetail) {
  if (document.status === "ready") {
    return `The backend has parsed this file into ${document.chunkCount ?? 0} chunks${document.pageCount ? ` across ${document.pageCount} pages` : ""}, and it is now queryable from the workspace.`
  }
  if (document.status === "processing") {
    return "The backend is currently parsing this file, generating chunks, embedding them, and updating the retrieval index."
  }
  if (document.status === "failed") {
    return document.errorMessage ?? "The last ingestion attempt failed before the document became queryable."
  }
  return "This file is stored by the backend, but parsing and indexing have not started yet."
}
