import { defaultWorkspaceSettings, settingsStorageKey, uploadedItemsStorageKey } from "@/lib/product-config"
import type { UploadItem, WorkspaceSettings } from "@/types/product"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isUploadItem(value: unknown): value is UploadItem {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.type === "string" &&
    typeof value.size === "number" &&
    typeof value.sizeLabel === "string" &&
    typeof value.addedAt === "string" &&
    typeof value.collection === "string" &&
    typeof value.status === "string" &&
    value.source === "local-upload"
  )
}

export function readUploadedItems(): UploadItem[] {
  const saved = window.localStorage.getItem(uploadedItemsStorageKey)
  if (!saved) return []

  const parsed = JSON.parse(saved) as unknown
  if (!Array.isArray(parsed)) return []

  return parsed.filter(isUploadItem)
}

export function writeUploadedItems(items: UploadItem[]) {
  window.localStorage.setItem(uploadedItemsStorageKey, JSON.stringify(items))
}

export function clearUploadedItems() {
  window.localStorage.removeItem(uploadedItemsStorageKey)
}

export function readWorkspaceSettings(): WorkspaceSettings {
  const saved = window.localStorage.getItem(settingsStorageKey)
  if (!saved) return defaultWorkspaceSettings

  const parsed = JSON.parse(saved) as Partial<WorkspaceSettings>
  return {
    ...defaultWorkspaceSettings,
    ...parsed,
    provider: {
      ...defaultWorkspaceSettings.provider,
      ...(isRecord(parsed?.provider) ? parsed.provider : {}),
    },
  }
}

export function writeWorkspaceSettings(settings: WorkspaceSettings) {
  window.localStorage.setItem(settingsStorageKey, JSON.stringify(settings))
}
