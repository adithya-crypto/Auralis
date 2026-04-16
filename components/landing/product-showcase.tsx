"use client"

import { useRef } from "react"
import { Upload, Search, FileCheck, Cpu } from "lucide-react"
import { 
  motion, 
  useScroll, 
  useTransform,
  Reveal,
  Parallax,
  GlowOrb,
  GlassPanel,
  appleEase
} from "./motion"

const showcaseItems = [
  {
    icon: Upload,
    title: "Upload Any Document",
    description: "PDF, Word, Markdown, and plain text. Drag and drop to begin.",
    visual: "upload",
    lightColor: "rgba(59, 130, 246, 0.06)",
  },
  {
    icon: Search,
    title: "Ask Anything",
    description: "Natural language queries with contextual understanding.",
    visual: "search",
    lightColor: "rgba(147, 51, 234, 0.05)",
  },
  {
    icon: FileCheck,
    title: "Grounded Answers",
    description: "Every answer includes citations to exact source passages.",
    visual: "sources",
    lightColor: "rgba(16, 185, 129, 0.05)",
  },
  {
    icon: Cpu,
    title: "Modern AI Stack",
    description: "State-of-the-art embeddings with local or cloud deployment.",
    visual: "tech",
    lightColor: "rgba(251, 146, 60, 0.04)",
  },
]

function UploadVisual() {
  return (
    <GlassPanel className="p-8" hover={true}>
      {/* Spotlight inside */}
      <motion.div
        className="absolute inset-0 rounded-3xl"
        style={{
          background: "radial-gradient(ellipse at 50% 30%, rgba(59,130,246,0.08) 0%, transparent 60%)",
        }}
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      
      <motion.div 
        className="relative flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.1] py-16 transition-all duration-500"
        whileHover={{ borderColor: "rgba(255,255,255,0.2)", backgroundColor: "rgba(255,255,255,0.01)" }}
      >
        <motion.div
          animate={{ y: [-4, 4, -4] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          <Upload size={28} className="mb-4 text-zinc-500" strokeWidth={1.5} />
        </motion.div>
        <p className="text-[14px] font-medium text-white">Drop files here</p>
        <p className="mt-1 text-[12px] text-zinc-600">PDF, DOCX, MD, TXT</p>
      </motion.div>
      <div className="relative mt-6 space-y-3">
        <div className="flex items-center gap-4 rounded-xl bg-white/[0.02] p-4">
          <div className="h-1.5 w-full rounded-full bg-white/[0.05] overflow-hidden">
            <motion.div 
              className="h-1.5 rounded-full bg-gradient-to-r from-blue-400/40 to-blue-400"
              initial={{ width: 0 }}
              whileInView={{ width: "80%" }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, duration: 1.5, ease: appleEase }}
            />
          </div>
          <span className="text-[12px] text-zinc-500">80%</span>
        </div>
      </div>
    </GlassPanel>
  )
}

function SearchVisual() {
  return (
    <GlassPanel className="p-8" hover={true}>
      {/* Spotlight inside */}
      <motion.div
        className="absolute inset-0 rounded-3xl"
        style={{
          background: "radial-gradient(ellipse at 50% 30%, rgba(147,51,234,0.08) 0%, transparent 60%)",
        }}
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      />
      
      <div className="relative mb-6 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-5 py-4">
        <Search size={16} className="text-zinc-500" strokeWidth={1.5} />
        <motion.span 
          className="text-[14px] text-white/90"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          What is the main hypothesis?
        </motion.span>
      </div>
      <div className="relative space-y-3">
        {["Neural network architecture", "Training methodology", "Benchmarks"].map((item, i) => (
          <motion.div
            key={item}
            className="flex items-center gap-4 rounded-xl bg-white/[0.02] p-4 transition-all duration-300"
            style={{ opacity: 1 - i * 0.15 }}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1 - i * 0.15, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 + i * 0.15, duration: 0.5, ease: appleEase }}
            whileHover={{ backgroundColor: "rgba(255,255,255,0.04)" }}
          >
            <motion.div 
              className="h-2 w-2 rounded-full bg-purple-400/60"
              animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
            />
            <span className="text-[13px] text-zinc-400">{item}</span>
          </motion.div>
        ))}
      </div>
    </GlassPanel>
  )
}

function SourcesVisual() {
  return (
    <GlassPanel className="p-8" hover={true}>
      {/* Spotlight inside */}
      <motion.div
        className="absolute inset-0 rounded-3xl"
        style={{
          background: "radial-gradient(ellipse at 50% 30%, rgba(16,185,129,0.08) 0%, transparent 60%)",
        }}
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />
      
      <motion.div 
        className="relative mb-6 rounded-xl bg-gradient-to-br from-white/[0.05] to-white/[0.01] p-5"
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.3, duration: 0.6, ease: appleEase }}
      >
        <p className="text-[14px] text-white/90">{"The model achieves 94.2% accuracy on the benchmark..."}</p>
      </motion.div>
      <div className="relative space-y-3">
        <motion.div 
          className="flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4"
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 0.5, ease: appleEase }}
          whileHover={{ borderColor: "rgba(16,185,129,0.3)" }}
        >
          <div className="flex items-center gap-3">
            <FileCheck size={14} className="text-emerald-400/80" strokeWidth={1.5} />
            <span className="text-[13px] text-white/80">research-paper.pdf</span>
          </div>
          <span className="text-[12px] text-emerald-400/60">Page 12</span>
        </motion.div>
        <motion.div 
          className="flex items-center justify-between rounded-xl bg-white/[0.02] p-4"
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6, duration: 0.5, ease: appleEase }}
        >
          <div className="flex items-center gap-3">
            <FileCheck size={14} className="text-zinc-600" strokeWidth={1.5} />
            <span className="text-[13px] text-zinc-500">methodology.md</span>
          </div>
          <span className="text-[12px] text-zinc-600">Section 3</span>
        </motion.div>
      </div>
    </GlassPanel>
  )
}

function TechVisual() {
  const technologies = ["OpenAI", "LangChain", "Pinecone", "Next.js"]
  return (
    <GlassPanel className="p-8" hover={true}>
      {/* Spotlight inside */}
      <motion.div
        className="absolute inset-0 rounded-3xl"
        style={{
          background: "radial-gradient(ellipse at 50% 30%, rgba(251,146,60,0.06) 0%, transparent 60%)",
        }}
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 3 }}
      />
      
      <div className="relative grid grid-cols-2 gap-3">
        {technologies.map((tech, i) => (
          <motion.div
            key={tech}
            className="flex items-center justify-center rounded-xl border border-white/[0.04] bg-white/[0.02] py-5 text-[13px] font-medium text-white/80"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 + i * 0.1, duration: 0.5, ease: appleEase }}
            whileHover={{ 
              borderColor: "rgba(255,255,255,0.12)",
              backgroundColor: "rgba(255,255,255,0.04)",
              scale: 1.02,
            }}
          >
            {tech}
          </motion.div>
        ))}
      </div>
      <div className="relative mt-6 flex items-center justify-center gap-2 text-[12px] text-zinc-600">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        >
          <Cpu size={13} strokeWidth={1.5} className="text-orange-400/60" />
        </motion.div>
        <span>Local or cloud deployment</span>
      </div>
    </GlassPanel>
  )
}

function ShowcaseVisual({ type }: { type: string }) {
  switch (type) {
    case "upload":
      return <UploadVisual />
    case "search":
      return <SearchVisual />
    case "sources":
      return <SourcesVisual />
    case "tech":
      return <TechVisual />
    default:
      return null
  }
}

export function ProductShowcase() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  const backgroundY = useTransform(scrollYProgress, [0, 1], [0, -100])

  return (
    <section id="product" ref={containerRef} className="relative overflow-hidden py-32 lg:py-40">
      {/* Animated multi-color background lighting */}
      <motion.div 
        className="pointer-events-none absolute inset-0"
        style={{ y: backgroundY }}
      >
        <GlowOrb 
          className="right-0 top-1/4" 
          size="700px"
          color="rgba(59, 130, 246, 0.03)"
          blur="140px"
        />
        <GlowOrb 
          className="left-0 top-1/2" 
          size="500px"
          color="rgba(147, 51, 234, 0.03)"
          blur="120px"
        />
        <GlowOrb 
          className="right-1/4 bottom-1/4" 
          size="400px"
          color="rgba(16, 185, 129, 0.02)"
          blur="100px"
        />
      </motion.div>

      <div className="absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,rgba(255,255,255,0.012),transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.01),transparent)]" />

      {/* Section Header */}
      <div className="landing-shell">
        <Reveal className="mx-auto max-w-xl text-center">
          <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Built for modern AI
          </h2>
          <p className="mt-5 text-[17px] text-zinc-500 lg:text-lg">
            Everything you need to extract insights with precision.
          </p>
        </Reveal>
      </div>

      {/* Showcase Items */}
      <div className="landing-shell mt-24 lg:mt-32">
        <div className="space-y-24 lg:space-y-40">
          {showcaseItems.map((item, index) => (
            <div
              key={item.title}
              className={`relative grid gap-12 lg:grid-cols-2 lg:gap-20 items-center ${
                index % 2 === 1 ? "lg:flex-row-reverse" : ""
              }`}
            >
              {/* Section-specific spotlight */}
              <motion.div
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                  background: `radial-gradient(ellipse at ${index % 2 === 0 ? '70%' : '30%'} 50%, ${item.lightColor} 0%, transparent 50%)`,
                }}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 0.8 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 1.25 }}
              />
              
              {/* Text Content */}
              <Reveal 
                className={index % 2 === 1 ? "lg:order-2" : ""}
                variants={index % 2 === 1 ? {
                  hidden: { opacity: 0, x: 40 },
                  visible: { opacity: 1, x: 0, transition: { duration: 1, ease: appleEase } }
                } : {
                  hidden: { opacity: 0, x: -40 },
                  visible: { opacity: 1, x: 0, transition: { duration: 1, ease: appleEase } }
                }}
              >
                <motion.div 
                  className="relative mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] overflow-hidden"
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Icon glow */}
                  <motion.div
                    className="absolute inset-0"
                    style={{ background: item.lightColor }}
                    animate={{ opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  />
                  <item.icon size={22} className="relative text-white/80" strokeWidth={1.5} />
                </motion.div>
                <h3 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl lg:text-4xl">
                  {item.title}
                </h3>
                <p className="mt-4 text-[17px] leading-relaxed text-zinc-500 lg:text-lg">
                  {item.description}
                </p>
              </Reveal>

              {/* Visual */}
              <Parallax 
                offset={30} 
                className={index % 2 === 1 ? "lg:order-1" : ""}
              >
                <Reveal
                  delay={0.2}
                  variants={index % 2 === 1 ? {
                    hidden: { opacity: 0, x: -30 },
                    visible: { opacity: 1, x: 0, transition: { duration: 1, ease: appleEase } }
                  } : {
                    hidden: { opacity: 0, x: 30 },
                    visible: { opacity: 1, x: 0, transition: { duration: 1, ease: appleEase } }
                  }}
                >
                  <ShowcaseVisual type={item.visual} />
                </Reveal>
              </Parallax>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
