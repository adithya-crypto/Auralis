"use client"

import { useRef } from "react"
import { Upload, Cpu, MessageCircle } from "lucide-react"
import { 
  motion, 
  useScroll, 
  useTransform,
  Reveal,
  GlowOrb,
  appleEase
} from "./motion"

const steps = [
  {
    step: "01",
    icon: Upload,
    title: "Upload",
    description: "Drop your documents",
    color: "rgba(59, 130, 246, 0.15)",
  },
  {
    step: "02",
    icon: Cpu,
    title: "Index",
    description: "AI processes and embeds",
    color: "rgba(147, 51, 234, 0.12)",
  },
  {
    step: "03",
    icon: MessageCircle,
    title: "Ask",
    description: "Query in natural language",
    color: "rgba(16, 185, 129, 0.12)",
  },
]

export function HowItWorks() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  const spotlightY = useTransform(scrollYProgress, [0, 1], [100, -100])

  return (
    <section id="how-it-works" ref={containerRef} className="relative py-32 lg:py-48 overflow-hidden">
      {/* Multi-layer ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <GlowOrb 
          className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" 
          size="900px"
          color="rgba(100, 130, 255, 0.03)"
          blur="160px"
        />
        
        {/* Moving spotlight */}
        <motion.div
          className="absolute left-1/2 top-1/2 h-[600px] w-[800px] -translate-x-1/2 -translate-y-1/2"
          style={{
            y: spotlightY,
            background: "radial-gradient(ellipse at center, rgba(147, 51, 234, 0.05) 0%, transparent 60%)",
            filter: "blur(80px)",
          }}
        />
      </div>

      <div className="absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,rgba(255,255,255,0.015),transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.01),transparent)]" />

      <div className="landing-shell relative">
        {/* Section Header */}
        <Reveal className="mx-auto max-w-xl text-center">
          <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            How it works
          </h2>
          <p className="mt-5 text-[17px] text-zinc-500 lg:text-lg">
            Three steps to intelligent document search.
          </p>
        </Reveal>

        {/* Steps */}
        <div className="mx-auto mt-20 max-w-4xl lg:mt-28">
          <div className="relative grid items-stretch gap-8 lg:grid-cols-3 lg:gap-6">
            {steps.map((item, index) => (
              <Reveal 
                key={item.step} 
                delay={index * 0.15}
                className="relative h-full"
              >
                <motion.div 
                  className="group relative flex h-full flex-col items-center overflow-hidden rounded-2xl border border-white/[0.04] bg-white/[0.01] p-8 text-center"
                  whileHover={{ 
                    borderColor: "rgba(255,255,255,0.12)",
                    backgroundColor: "rgba(255,255,255,0.02)",
                  }}
                  transition={{ duration: 0.5, ease: appleEase }}
                >
                  {/* Card spotlight on hover */}
                  <motion.div
                    className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                    style={{
                      background: `radial-gradient(circle at 50% 30%, ${item.color} 0%, transparent 70%)`,
                    }}
                  />

                  {/* Step number */}
                  <motion.div 
                    className="relative mb-6 text-[11px] font-medium tracking-wider text-zinc-600"
                    initial={{ opacity: 0, y: -10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + index * 0.15, duration: 0.5, ease: appleEase }}
                  >
                    STEP {item.step}
                  </motion.div>

                  {/* Icon with glow and pulse */}
                  <motion.div 
                    className="relative mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] overflow-hidden"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.3, ease: appleEase }}
                  >
                    {/* Icon inner glow on hover */}
                    <motion.div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{ background: item.color }}
                    />
                    <item.icon size={22} className="relative text-white/80" strokeWidth={1.5} />
                    
                    {/* Subtle pulse ring */}
                    <motion.div
                      className="absolute inset-0 rounded-2xl border border-white/10"
                      animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 3, repeat: Infinity, delay: index * 0.5 }}
                    />
                  </motion.div>

                  {/* Title */}
                  <h3 className="relative text-[17px] font-medium text-white">{item.title}</h3>

                  {/* Description */}
                  <p className="relative mt-2 text-[13px] text-zinc-500">
                    {item.description}
                  </p>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
