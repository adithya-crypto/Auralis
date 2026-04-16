import type { LucideIcon } from "lucide-react"

export type AsyncStatus = "idle" | "loading" | "success" | "empty" | "error"

export type DocumentStatus = "uploading" | "uploaded" | "processing" | "ready" | "failed"

export interface ApiErrorState {
  title: string
  message: string
  retryLabel?: string
}

export interface Citation {
  id: string
  title: string
  location: string
  excerpt: string
  confidence?: string
  documentId?: string
  chunkId?: string
  pageNumber?: number | null
  score?: number
}

export interface ChatMessage {
  id: string
  role: "user" | "assistant" | "system"
  content: string
  createdAt: string
  status?: "draft" | "queued" | "sent" | "error"
  citations?: Citation[]
}

export interface ChatThread {
  id: string
  title: string
  updatedAt: string
  status: "draft" | "ready" | "unavailable"
  messages: ChatMessage[]
}

export interface UploadItem {
  id: string
  name: string
  type: string
  size: number
  sizeLabel: string
  addedAt: string
  collection: string
  status: DocumentStatus
  source: "local-upload"
  errorMessage?: string
}

export interface Document {
  id: string
  title: string
  filename: string
  type: string
  contentType: string
  sizeBytes: number
  sizeLabel: string
  createdAt: string
  updatedAt: string
  status: DocumentStatus
  source: "local-upload" | "api"
  collection?: string
  pageCount?: number | null
  chunkCount?: number
  storagePath?: string
  checksum?: string | null
  errorMessage?: string | null
  processedAt?: string | null
}

export type DocumentListItem = Document
export type DocumentDetail = Document

export interface ChatQueryInput {
  question: string
  documentIds?: string[]
  topK?: number
}

export interface ChatQueryResult {
  answer: string
  citations: Citation[]
  retrievalCount: number
  answerMode: string
  provider: string
  warning?: string | null
}

export interface ModelProviderConfig {
  provider: string
  model: string
  apiKeyConfigured: boolean
}

export interface WorkspaceSettings {
  workspaceName: string
  defaultPrivacy: string
  citationDisplay: string
  retrievalDepth: string
  rerankingEnabled: boolean
  requireCitations: boolean
  responseStyle: string
  provider: ModelProviderConfig
}

export interface AsyncPageState<T> {
  status: AsyncStatus
  data: T | null
  error?: ApiErrorState | null
}

export interface SelectOption {
  label: string
  value: string
}

export interface SettingsFieldConfig {
  key: keyof WorkspaceSettings
  label: string
  hint: string
  control: "toggle" | "select"
  options?: SelectOption[]
}

export interface SettingsSectionConfig {
  id: string
  title: string
  description: string
  icon: LucideIcon
  accent: "cyan" | "white" | "magenta" | "orange" | "green" | "blue" | "silver"
  items: SettingsFieldConfig[]
}
