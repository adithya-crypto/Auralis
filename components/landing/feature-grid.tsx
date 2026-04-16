"use client"

import { useRef } from "react"
import { Files, Zap, Quote, Shield, Database, Workflow } from "lucide-react"
import { 
  motion, 
  useScroll, 
  useTransform,
  Reveal,
  StaggerContainer,
  StaggerItem,
  GlowOrb,
  appleEase
} from "./motion"

const features = [
  {
    icon: Files,
    title: "Multi-Document",
    description: "Query across multiple documents simultaneously.",
    color: "rgba(59, 130, 246, 0.15)",
  },
  {
    icon: Zap,
    title: "Instant Search",
    description: "Lightning-fast semantic retrieval.",
    color: "rgba(251, 191, 36, 0.12)",
  },
  {
    icon: Quote,
    title: "Source Citations",
    description: "Every answer includes precise sources.",
    color: "rgba(147, 51, 234, 0.12)",
  },
  {
    icon: Shield,
    title: "Secure & Local",
    description: "Your data stays under your control.",
    color: "rgba(16, 185, 129, 0.12)",
  },
  {
    icon: Database,
    title: "Flexible Storage",
    description: "Multiple vector database options.",
    color: "rgba(236, 72, 153, 0.10)",
  },
  {
    icon: Workflow,
    title: "API Ready",
    description: "RESTful API for seamless integration.",
    color: "rgba(251, 146, 60, 0.12)",
  },
]

export function FeatureGrid() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  const backgroundX = useTransform(scrollYProgress, [0, 1], [100, -100])
  const spotlightOpacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0])

  return (
    <section id="features" ref={containerRef} className="relative py-32 lg:py-40 overflow-hidden">
      {/* Animated multi-layer background */}
      <motion.div 
        className="pointer-events-none absolute inset-0"
        style={{ x: backgroundX }}
      >
        <GlowOrb 
          className="right-0 top-1/2 -translate-y-1/2" 
          size="800px"
          color="rgba(100, 130, 255, 0.03)"
          blur="140px"
        />
      </motion.div>
      
      {/* Central spotlight */}
      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[800px] w-[1200px] -translate-x-1/2 -translate-y-1/2"
        style={{
          opacity: spotlightOpacity,
          background: "radial-gradient(ellipse at center, rgba(147, 51, 234, 0.04) 0%, transparent 50%)",
          filter: "blur(60px)",
        }}
      />

      <div className="absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,rgba(255,255,255,0.012),transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.01),transparent)]" />

      <div className="landing-shell relative">
        {/* Section Header */}
        <Reveal className="mx-auto max-w-xl text-center">
          <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Everything you need
          </h2>
          <p className="mt-5 text-[17px] text-zinc-500 lg:text-lg">
            Built for production-ready document intelligence.
          </p>
        </Reveal>

        {/* Feature Grid */}
        <StaggerContainer className="mx-auto mt-20 grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:mt-24">
          {features.map((feature, index) => (
            <StaggerItem key={feature.title}>
              <motion.div
                className="group relative h-full overflow-hidden rounded-2xl border border-white/[0.04] bg-white/[0.01] p-7"
                whileHover={{ 
                  borderColor: "rgba(255,255,255,0.12)",
                  backgroundColor: "rgba(255,255,255,0.02)",
                  y: -4,
                }}
                transition={{ duration: 0.4, ease: appleEase }}
              >
                {/* Card spotlight on hover */}
                <motion.div
                  className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                  style={{
                    background: `radial-gradient(circle at 50% 0%, ${feature.color} 0%, transparent 60%)`,
                  }}
                />
                
                {/* Icon with glow */}
                <motion.div 
                  className="relative mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] overflow-hidden"
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.3, ease: appleEase }}
                >
                  {/* Icon inner glow */}
                  <motion.div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{ background: feature.color }}
                  />
                  <feature.icon size={18} className="relative text-zinc-400 group-hover:text-white/80 transition-colors duration-500" strokeWidth={1.5} />
                </motion.div>
                
                <h3 className="relative text-[15px] font-medium text-white">{feature.title}</h3>
                <p className="relative mt-2 text-[13px] leading-relaxed text-zinc-500">
                  {feature.description}
                </p>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  )
}
