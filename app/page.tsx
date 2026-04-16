import { Navbar } from "@/components/landing/navbar"
import { Hero } from "@/components/landing/hero"
import { CinematicShowcase } from "@/components/landing/cinematic-showcase"
import { ProductShowcase } from "@/components/landing/product-showcase"
import { FeatureGrid } from "@/components/landing/feature-grid"
import { HowItWorks } from "@/components/landing/how-it-works"
import { TrustSection } from "@/components/landing/trust-section"
import { FinalCTA } from "@/components/landing/final-cta"
import { Footer } from "@/components/landing/footer"

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-transparent">
      <Navbar />
      <Hero />
      <CinematicShowcase />
      <ProductShowcase />
      <FeatureGrid />
      <HowItWorks />
      <TrustSection />
      <FinalCTA />
      <Footer />
    </main>
  )
}
