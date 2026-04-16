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
  { label: "All collections", value: "all" },
  { label: "General", value: "general" },
  { label: "Legal", value: "legal" },
  { label: "Research", value: "research" },
] as const

export const libraryStatusOptions = [
  { label: "All status", value: "all" },
  { label: "Staged", value: "staged" },
  { label: "Uploading", value: "uploading" },
  { label: "Processing", value: "processing" },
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
    description: "These defaults shape the frontend shell today and are ready to be persisted by the backend later.",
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
    description: "These settings define how future backend retrieval results should be presented and constrained.",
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
        hint: "Frontend toggle only until ranking services are connected.",
        control: "toggle",
      },
      {
        key: "requireCitations",
        label: "Require citations",
        hint: "Prepared for answer validation rules later.",
        control: "toggle",
      },
    ],
  },
  {
    id: "models",
    title: "Model defaults",
    description: "Provider settings remain intentionally unconfigured until real backend model routing is connected.",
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
    getValue: () => "Local only",
    label: "browser session",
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
    getValue: (settings: WorkspaceSettings) => (settings.provider.apiKeyConfigured ? "Configured" : "Unconfigured"),
    label: "backend not connected",
    icon: Globe2,
  },
] as const

