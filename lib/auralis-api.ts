import type { ChatQueryInput, ChatQueryResult, DocumentDetail, DocumentListItem } from "@/types/product"
import { z } from "zod"

const DEFAULT_API_BASE_URL = "http://127.0.0.1:8000/api"
const API_TIMEOUT_MS = 20000

function getApiBaseUrl() {
  const configuredBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "")
  if (configuredBaseUrl) return configuredBaseUrl

  if (typeof window !== "undefined") {
    return `${window.location.protocol}//${window.location.hostname}:8000/api`
  }

  return DEFAULT_API_BASE_URL
}

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

const backendDocumentListItemSchema = z.object({
  id: z.string().min(1),
  filename: z.string().min(1),
  file_type: z.string().min(1),
  content_type: z.string().min(1),
  size_bytes: z.number().nonnegative(),
  page_count: z.number().int().nullable(),
  status: z.enum(["uploaded", "processing", "ready", "failed"]),
  created_at: z.string(),
  updated_at: z.string(),
})

const backendDocumentDetailSchema = backendDocumentListItemSchema.extend({
  storage_path: z.string().min(1),
  chunk_count: z.number().int().nonnegative(),
  checksum: z.string().nullable(),
  error_message: z.string().nullable(),
  processed_at: z.string().nullable(),
})

const backendChatCitationSchema = z.object({
  document_id: z.string().min(1),
  filename: z.string().min(1),
  chunk_id: z.string().min(1),
  page_number: z.number().int().nullable(),
  snippet: z.string(),
  score: z.number(),
})

const backendChatQueryResponseSchema = z.object({
  answer: z.string(),
  citations: z.array(backendChatCitationSchema),
  retrieval_count: z.number().int().nonnegative(),
  answer_mode: z.string().min(1),
  provider: z.string().min(1),
  warning: z.string().nullable(),
})

type BackendDocumentListItem = z.infer<typeof backendDocumentListItemSchema>
type BackendDocumentDetail = z.infer<typeof backendDocumentDetailSchema>
type BackendChatQueryResponse = z.infer<typeof backendChatQueryResponseSchema>

async function apiRequest<T>(path: string, schema: z.ZodSchema<T>, init?: RequestInit): Promise<T> {
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), API_TIMEOUT_MS)

  let response: Response
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, { ...init, signal: controller.signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("The request timed out before the backend responded.", 408)
    }

    throw new ApiError("The backend could not be reached. Check the API server and network connection.", 0)
  } finally {
    window.clearTimeout(timeoutId)
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`
    try {
      const payload = (await response.json()) as { detail?: string }
      if (payload.detail) message = payload.detail
    } catch {
      // ignore non-json error payloads
    }
    throw new ApiError(message, response.status)
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new ApiError("The backend returned an unreadable response.", response.status)
  }

  const parsed = schema.safeParse(payload)
  if (!parsed.success) {
    throw new ApiError("The backend returned an unexpected response shape.", response.status)
  }

  return parsed.data
}

export async function fetchDocuments(): Promise<DocumentListItem[]> {
  const documents = await apiRequest("/documents", z.array(backendDocumentListItemSchema))
  return documents.map(mapDocumentListItem)
}

export async function uploadDocument(file: File): Promise<DocumentListItem> {
  const formData = new FormData()
  formData.append("file", file)

  const document = await apiRequest("/documents/upload", backendDocumentListItemSchema, {
    method: "POST",
    body: formData,
  })
  return mapDocumentListItem(document)
}

export async function ingestDocument(documentId: string): Promise<DocumentDetail> {
  const document = await apiRequest(`/documents/${documentId}/ingest`, backendDocumentDetailSchema, {
    method: "POST",
  })
  return mapDocumentDetail(document)
}

export async function fetchDocumentDetail(documentId: string): Promise<DocumentDetail> {
  const document = await apiRequest(`/documents/${documentId}`, backendDocumentDetailSchema)
  return mapDocumentDetail(document)
}

export async function queryDocuments(input: ChatQueryInput): Promise<ChatQueryResult> {
  const response = await apiRequest("/chat/query", backendChatQueryResponseSchema, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      question: input.question,
      document_ids: input.documentIds ?? [],
      top_k: input.topK,
    }),
  })

  return {
    answer: response.answer,
    citations: response.citations.map((citation) => ({
      id: citation.chunk_id,
      title: citation.filename,
      location: citation.page_number ? `Page ${citation.page_number}` : "Page unavailable",
      excerpt: citation.snippet,
      confidence: formatScore(citation.score),
      documentId: citation.document_id,
      chunkId: citation.chunk_id,
      pageNumber: citation.page_number,
      score: citation.score,
    })),
    retrievalCount: response.retrieval_count,
    answerMode: response.answer_mode,
    provider: response.provider,
    warning: response.warning,
  }
}

function mapDocumentListItem(document: BackendDocumentListItem): DocumentListItem {
  return {
    id: document.id,
    title: document.filename,
    filename: document.filename,
    type: document.file_type.toUpperCase(),
    contentType: document.content_type,
    sizeBytes: document.size_bytes,
    sizeLabel: formatBytes(document.size_bytes),
    createdAt: document.created_at,
    updatedAt: document.updated_at,
    status: document.status,
    pageCount: document.page_count,
    source: "api",
  }
}

function mapDocumentDetail(document: BackendDocumentDetail): DocumentDetail {
  return {
    ...mapDocumentListItem(document),
    storagePath: document.storage_path,
    chunkCount: document.chunk_count,
    checksum: document.checksum,
    errorMessage: document.error_message,
    processedAt: document.processed_at,
  }
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function formatScore(score: number) {
  if (score >= 0.3) return "High"
  if (score >= 0.15) return "Medium"
  return "Low"
}
