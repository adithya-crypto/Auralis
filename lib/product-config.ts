import { BrainCircuit, Building2, FileSearch, Globe2, LockKeyhole, SlidersHorizontal } from "lucide-react"

import type { SettingsSectionConfig, WorkspaceSettings } from "@/types/product"

export const uploadedItemsStorageKey = "auralis_uploaded_items"
export const settingsStorageKey = "auralis_settings_state"

export const productNav = [
  { href: "/app", label: "Workspace" },
  { href: "/app/library", label: "Library" },
  { href: "/app/settings", label: "Settings" },
] as const

export const libraryCollectionOptions = [
  { label: "All documents", value: "all" },
] as const

export const libraryStatusOptions = [
  { label: "All status", value: "all" },
  { label: "Uploading", value: "uploading" },
  { label: "Uploaded", value: "uploaded" },
  { label: "Processing", value: "processing" },
  { label: "Ready", value: "ready" },
  { label: "Failed", value: "failed" },
] as const

export const defaultWorkspaceSettings: WorkspaceSettings = {
  workspaceName: "Auralis workspace",
  defaultPrivacy: "private",
  citationDisplay: "title-anchor",
  retrievalDepth: "balanced",
  rerankingEnabled: true,
  requireCitations: true,
  responseStyle: "executive",
  provider: {
    provider: "unconfigured",
    model: "",
    apiKeyConfigured: false,
  },
}

export const settingsSections: SettingsSectionConfig[] = [
  {
    id: "workspace",
    title: "Workspace defaults",
    description: "These defaults shape the frontend shell today and remain isolated to browser preferences until backend settings persistence exists.",
    icon: Building2,
    accent: "cyan",
    items: [
      {
        key: "workspaceName",
        label: "Workspace name",
        hint: "Used in the shell and future shared views.",
        control: "select",
        options: [
          { label: "Auralis workspace", value: "Auralis workspace" },
          { label: "Research workspace", value: "Research workspace" },
          { label: "Review workspace", value: "Review workspace" },
        ],
      },
      {
        key: "defaultPrivacy",
        label: "Default privacy",
        hint: "Prepared for backend access-control enforcement.",
        control: "select",
        options: [
          { label: "Private", value: "private" },
          { label: "Workspace", value: "workspace" },
          { label: "Restricted", value: "restricted" },
        ],
      },
      {
        key: "citationDisplay",
        label: "Citation display",
        hint: "Controls how future evidence anchors will render in the UI.",
        control: "select",
        options: [
          { label: "Title + anchor", value: "title-anchor" },
          { label: "Anchor only", value: "anchor-only" },
          { label: "Full metadata", value: "full-metadata" },
        ],
      },
    ],
  },
  {
    id: "retrieval",
    title: "Retrieval defaults",
    description: "These settings affect local presentation preferences only. Backend retrieval correctness is enforced server-side.",
    icon: FileSearch,
    accent: "blue",
    items: [
      {
        key: "retrievalDepth",
        label: "Retrieval depth",
        hint: "Prepared for future search and ranking controls.",
        control: "select",
        options: [
          { label: "Balanced", value: "balanced" },
          { label: "Broad", value: "broad" },
          { label: "Precise", value: "precise" },
        ],
      },
      {
        key: "rerankingEnabled",
        label: "Re-ranking",
        hint: "Presentation-only toggle until ranking controls are exposed by the backend.",
        control: "toggle",
      },
      {
        key: "requireCitations",
        label: "Require citations",
        hint: "Matches the product posture, but backend citation enforcement already remains mandatory.",
        control: "toggle",
      },
    ],
  },
  {
    id: "models",
    title: "Model defaults",
    description: "Provider credentials and model routing live on the backend. This page only reflects local UI preferences.",
    icon: BrainCircuit,
    accent: "magenta",
    items: [
      {
        key: "responseStyle",
        label: "Response style",
        hint: "Prepared for future generation preferences.",
        control: "select",
        options: [
          { label: "Executive", value: "executive" },
          { label: "Analyst", value: "analyst" },
          { label: "Conversational", value: "conversational" },
        ],
      },
    ],
  },
]

export const settingsSummaryCards = [
  {
    title: "Persistence",
    getValue: () => "Browser only",
    label: "preferences only",
    icon: LockKeyhole,
  },
  {
    title: "Retrieval",
    getValue: (settings: WorkspaceSettings) => settings.retrievalDepth,
    label: "frontend default",
    icon: SlidersHorizontal,
  },
  {
    title: "Provider",
    getValue: (settings: WorkspaceSettings) => (settings.provider.apiKeyConfigured ? "Configured" : "Backend-managed"),
    label: "runtime environment",
    icon: Globe2,
  },
] as const
