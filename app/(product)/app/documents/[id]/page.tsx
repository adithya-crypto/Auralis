import { notFound } from "next/navigation"

import { DocumentDetailView } from "@/components/product/document-detail-view"

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)

  if (!isUuid) {
    notFound()
  }

  return <DocumentDetailView id={id} />
}
