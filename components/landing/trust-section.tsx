"use client"

import { Reveal, StaggerContainer, StaggerItem, motion, appleEase } from "./motion"

const tools = [
  { name: "OpenAI", role: "reasoning layer" },
  { name: "LangChain", role: "retrieval orchestration" },
  { name: "Pinecone", role: "vector search" },
  { name: "Vercel", role: "delivery surface" },
]

export function TrustSection() {
  return (
    <section className="relative overflow-hidden py-28 lg:py-36">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,rgba(255,255,255,0.015),transparent)]" />
        <div className="absolute left-1/2 top-1/2 h-[32rem] w-[54rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.03),transparent_68%)] blur-[80px]" />
        <div className="absolute right-[8%] top-[28%] h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(100,130,255,0.05),transparent_70%)] blur-[70px]" />
      </div>

      <div className="landing-shell relative">
        <div className="grid gap-10 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)] xl:items-end">
          <Reveal className="max-w-3xl text-center xl:text-left">
            <p className="text-[12px] font-medium uppercase tracking-[0.22em] text-zinc-600">
              Foundation
            </p>
            <h2 className="mt-6 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Built on the tools that make grounded answers feel dependable.
            </h2>
            <p className="mt-6 max-w-2xl text-[15px] leading-8 text-zinc-500 lg:text-[17px] xl:max-w-xl">
              The stack stays deliberately restrained: strong reasoning, retrieval that stays close to source, and infrastructure built for a calm product experience.
            </p>
          </Reveal>

        <StaggerContainer className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4">
          {tools.map((tool) => (
            <StaggerItem key={tool.name}>
              <motion.div
                className="group relative overflow-hidden rounded-[1.8rem] border border-white/[0.05] bg-white/[0.02] px-5 py-5 backdrop-blur-xl"
                whileHover={{ y: -2, borderColor: "rgba(255,255,255,0.1)", backgroundColor: "rgba(255,255,255,0.03)" }}
                transition={{ duration: 0.45, ease: appleEase }}
              >
                <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.04),transparent_60%)]" />
                <div className="relative">
                  <div className="text-[1rem] font-medium tracking-[-0.02em] text-white">{tool.name}</div>
                  <div className="mt-2 text-[12px] uppercase tracking-[0.18em] text-zinc-600">{tool.role}</div>
                </div>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerContainer>
        </div>
      </div>
    </section>
  )
}
