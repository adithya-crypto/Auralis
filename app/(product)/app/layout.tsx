import { Suspense } from "react"
import { ProductShell } from "@/components/product/product-shell"

export default function InternalAppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <Suspense fallback={<div className="min-h-screen bg-transparent" />}>
    <ProductShell>{children}</ProductShell>
  </Suspense>
}
