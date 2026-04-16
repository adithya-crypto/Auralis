"use client"

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import { ChevronDown, Filter, LoaderCircle, Search, UploadCloud } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { EmptyStateCard, MetricCard, ProductActionLink, ProductGhostButton, ProductLabel, ProductSelectField, ProductReveal, ProductSectionHeader, ProductSurface } from "@/components/product/primitives"
import { ApiError, fetchDocuments, ingestDocument, uploadDocument } from "@/lib/auralis-api"
import { libraryCollectionOptions, libraryStatusOptions } from "@/lib/product-config"
import type { ApiErrorState, DocumentListItem, DocumentStatus } from "@/types/product"

const SUPPORTED_UPLOAD_TYPES = [".pdf", ".docx", ".txt", ".md"]

const statusStyles: Record<DocumentStatus, string> = {
  uploading: "border-cyan-400/20 bg-cyan-400/10 text-cyan-100",
  uploaded: "border-white/15 bg-white/[0.08] text-white",
  processing: "border-cyan-400/20 bg-cyan-400/10 text-cyan-100",
  ready: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
  failed: "border-rose-400/20 bg-rose-400/10 text-rose-200",
}

export function LibraryView() {
  const [query, setQuery] = useState("")
  const [collectionValue, setCollectionValue] = useState<string>(libraryCollectionOptions[0].value)
  const [statusValue, setStatusValue] = useState<string>(libraryStatusOptions[0].value)
  const [isReady, setIsReady] = useState(false)
  const [isFiltering, setIsFiltering] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [documents, setDocuments] = useState<DocumentListItem[]>([])
  const [libraryError, setLibraryError] = useState<ApiErrorState | null>(null)
  const [uploadNotice, setUploadNotice] = useState<string | null>(null)
  const [ingestingIds, setIngestingIds] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    void loadDocuments()

    const timer = window.setTimeout(() => setIsReady(true), 500)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!isReady) return
    setIsFiltering(true)
    const timer = window.setTimeout(() => setIsFiltering(false), 180)
    return () => window.clearTimeout(timer)
  }, [query, collectionValue, statusValue, isReady])

  const filteredDocuments = useMemo(() => {
    if (!documents.length) return []

    return documents.filter((document) => {
      const queryText = `${document.filename} ${document.type} ${document.status}`.toLowerCase()
      const matchesQuery = query.trim() ? queryText.includes(query.trim().toLowerCase()) : true
      const matchesCollection = true
      const matchesStatus = statusValue === "all" ? true : document.status === statusValue

      return matchesQuery && matchesCollection && matchesStatus
    })
  }, [collectionValue, documents, query, statusValue])

  const overview = useMemo(() => {
    const uploadedCount = documents.filter((document) => document.status === "uploaded").length
    const processingCount = documents.filter((document) => document.status === "processing" || document.status === "uploading").length
    const readyCount = documents.filter((document) => document.status === "ready").length
    const readiness = readyCount > 0 ? "Ready" : documents.length ? "Indexing" : "Waiting"

    return [
      { title: "Uploaded", value: `${uploadedCount}`, label: "awaiting ingestion", icon: UploadCloud },
      { title: "Pending", value: `${processingCount}`, label: "processing or ingesting", icon: Filter },
      { title: "Indexed", value: `${readyCount}`, label: "ready to query", icon: Search },
      { title: "Backend readiness", value: readiness, label: "live document service", icon: ChevronDown },
    ]
  }, [documents])

  const hasNoResults = documents.length > 0 && !isFiltering && filteredDocuments.length === 0

  async function loadDocuments() {
    setIsLoading(true)
    setLibraryError(null)

    try {
      const nextDocuments = await fetchDocuments()
      setDocuments(nextDocuments)
    } catch (error) {
      setLibraryError({
        title: "Document library unavailable",
        message: error instanceof Error ? error.message : "The backend document list could not be loaded.",
        retryLabel: "Retry library",
      })
    } finally {
      setIsLoading(false)
    }
  }

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
      const files = Array.from(event.target.files ?? [])
    if (!files.length) return

    const validFiles = files.filter((file) => {
      const lowerName = file.name.toLowerCase()
      return SUPPORTED_UPLOAD_TYPES.some((extension) => lowerName.endsWith(extension))
    })
    const invalidFiles = files.filter((file) => !validFiles.includes(file))

    if (!validFiles.length) {
      setLibraryError({
        title: "Unsupported file selection",
        message: "Only PDF, DOCX, TXT, and MD files can be uploaded.",
        retryLabel: "Try again",
      })
      event.target.value = ""
      return
    }

    setUploading(true)
    setUploadNotice(null)
    setLibraryError(null)

    try {
      for (const file of validFiles) {
        await uploadDocument(file)
      }

      await loadDocuments()
      if (invalidFiles.length) {
        setUploadNotice(
          `${validFiles.length} document${validFiles.length === 1 ? "" : "s"} uploaded. ${invalidFiles.length} unsupported file${invalidFiles.length === 1 ? " was" : "s were"} skipped.`,
        )
      } else {
        setUploadNotice(
          validFiles.length === 1 ? "Document uploaded successfully." : `${validFiles.length} documents uploaded successfully.`,
        )
      }
    } catch (error) {
      setLibraryError({
        title: "Upload failed",
        message: error instanceof Error ? error.message : "The selected file could not be uploaded.",
        retryLabel: "Try again",
      })
    } finally {
      setUploading(false)
      event.target.value = ""
    }
  }

  async function handleIngest(documentId: string) {
    setIngestingIds((current) => [...current, documentId])
    setUploadNotice(null)

    try {
      const updatedDocument = await ingestDocument(documentId)
      setDocuments((current) => current.map((document) => (document.id === documentId ? updatedDocument : document)))
      setUploadNotice("Document ingestion completed.")
    } catch (error) {
      setLibraryError({
        title: "Ingestion failed",
        message: error instanceof Error ? error.message : "The document could not be ingested.",
        retryLabel: "Retry ingestion",
      })
      await loadDocuments()
    } finally {
      setIngestingIds((current) => current.filter((id) => id !== documentId))
    }
  }

  return (
    <div className="space-y-6 pb-8">
      <ProductReveal>
        <ProductSectionHeader
          eyebrow="Library"
          title="A quiet document intake surface, now connected to the live backend."
          description="Upload, track, and ingest documents against the FastAPI service while preserving the existing intake, filtering, and routing flow."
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
                Live backend intake
              </div>
              <h2 className="mt-5 max-w-2xl text-[2rem] font-semibold tracking-[-0.05em] text-white">
                Upload now, ingest when you are ready.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400">
                Files are stored by the backend immediately, then indexed on demand so you can control when each document becomes queryable.
              </p>
            </div>
            <div className="p-6 lg:p-8">
              <input
                ref={inputRef}
                type="file"
                multiple
                accept={SUPPORTED_UPLOAD_TYPES.join(",")}
                className="hidden"
                onChange={handleUpload}
              />
              <div className="rounded-[1.8rem] border border-dashed border-white/[0.12] bg-[linear-gradient(180deg,rgba(255,255,255,0.045),rgba(255,255,255,0.02))] px-6 py-10 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.5rem] border border-white/[0.08] bg-white/[0.05]">
                  <UploadCloud size={22} className="text-white/85" />
                </div>
                <div className="mt-5 text-lg font-medium tracking-[-0.03em] text-white">Browse files to upload them to Auralis</div>
                <p className="mt-2 text-sm text-zinc-500">Supported formats: PDF, DOCX, TXT, and MD. Uploaded files can then be ingested into the retrieval index from the library list below.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    disabled={uploading}
                    className="inline-flex h-11 items-center justify-center rounded-full bg-white px-5 text-sm font-medium text-[#091019] shadow-[0_10px_30px_rgba(255,255,255,0.08)] disabled:opacity-60"
                    onClick={() => inputRef.current?.click()}
                  >
                    {uploading ? "Uploading..." : "Select files"}
                  </button>
                  <ProductGhostButton disabled={isLoading || uploading} onClick={() => void loadDocuments()}>
                    Refresh library
                  </ProductGhostButton>
                </div>
                {uploadNotice ? <div className="mt-4 text-sm text-zinc-400">{uploadNotice}</div> : null}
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
                placeholder="Search documents by filename, type, or status"
                className="w-full bg-transparent outline-none placeholder:text-zinc-500"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <div className="min-w-[190px]">
                <ProductSelectField value={collectionValue} onValueChange={setCollectionValue} options={[...libraryCollectionOptions]} />
              </div>
              <div className="min-w-[170px]">
                <ProductSelectField value={statusValue} onValueChange={setStatusValue} options={[...libraryStatusOptions]} />
              </div>
            </div>
          </div>
        </ProductSurface>
      </ProductReveal>

      <ProductReveal delay={0.16}>
        {isLoading || isFiltering || !isReady ? (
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
            cta={libraryError.retryLabel ?? "Retry library"}
            eyebrow="Error state"
            note="Backend documents API"
            onCtaClick={() => void loadDocuments()}
          />
        ) : documents.length === 0 ? (
          <EmptyStateCard
            title="No documents uploaded yet"
            description="Upload a supported file to seed the live backend library, then ingest it so it becomes searchable in the workspace."
            cta="Select files"
            eyebrow="Library empty"
            note="Backend connected"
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
            {filteredDocuments.map((document) => {
              const isIngesting = ingestingIds.includes(document.id)
              const canIngest = document.status === "uploaded" || document.status === "failed"

              return (
                <ProductSurface key={document.id} className="p-5 transition-colors duration-700 hover:bg-white/[0.025]" accent="blue" depth="medium">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          href={`/app/documents/${document.id}`}
                          className="text-[1.18rem] font-semibold tracking-[-0.04em] text-white transition-opacity hover:opacity-80"
                        >
                          {document.filename}
                        </Link>
                        <div className={`rounded-full border px-3 py-1 text-[11px] font-medium capitalize ${statusStyles[document.status]}`}>
                          {document.status}
                        </div>
                      </div>
                      <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400">
                        {document.status === "ready"
                          ? "This document has been indexed and is available to the query workspace."
                          : document.status === "processing"
                            ? "This document is currently being ingested and indexed by the backend."
                            : document.status === "failed"
                              ? "This document failed ingestion. Review it in detail or retry indexing from here."
                              : "This document has been uploaded to the backend and is waiting to be ingested into the index."}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm lg:w-[360px]">
                      <Meta label="Type" value={document.type} />
                      <Meta label="Source" value="Backend API" />
                      <Meta label="Pages" value={document.pageCount ? `${document.pageCount}` : "Pending"} />
                      <Meta label="Status" value={document.status} />
                    </div>
                  </div>
                  <div className="mt-5 flex flex-col gap-3 border-t border-white/[0.06] pt-4 text-[12px] text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <span>{formatRelativeTime(document.updatedAt)}</span>
                      <span>{document.sizeLabel}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/app/documents/${document.id}`}
                        className="inline-flex h-10 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] px-4 text-sm font-medium text-white"
                      >
                        Open detail
                      </Link>
                      {canIngest ? (
                        <button
                          type="button"
                          disabled={isIngesting}
                          onClick={() => void handleIngest(document.id)}
                          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-[#091019] disabled:opacity-60"
                        >
                          {isIngesting ? <LoaderCircle size={14} className="animate-spin" /> : null}
                          {document.status === "failed" ? "Retry ingest" : "Ingest"}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </ProductSurface>
              )
            })}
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
  if (Number.isNaN(date.getTime())) return "Updated recently"

  const minutes = Math.max(1, Math.round((Date.now() - date.getTime()) / 60000))
  if (minutes < 60) return `Updated ${minutes}m ago`

  const hours = Math.round(minutes / 60)
  if (hours < 24) return `Updated ${hours}h ago`

  return `Updated ${Math.round(hours / 24)}d ago`
}
