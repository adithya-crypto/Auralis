"use client"

import { useRef } from "react"
import { Search, FileText, Sparkles, Zap } from "lucide-react"
import { 
  motion, 
  useScroll, 
  useTransform, 
  useSpring,
  Reveal,
  GlassPanel,
  GlowOrb,
  appleEase
} from "./motion"

export function CinematicShowcase() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  const y = useTransform(scrollYProgress, [0, 1], [100, -100])
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0])
  const scale = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.92, 1, 1, 0.95])
  
  const smoothY = useSpring(y, { stiffness: 100, damping: 30 })
  const smoothScale = useSpring(scale, { stiffness: 100, damping: 30 })

  // Spotlight follows scroll position
  const spotlightX = useTransform(scrollYProgress, [0, 0.5, 1], ["-20%", "0%", "20%"])
  const spotlightOpacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.3, 0.8, 0.8, 0.3])

  return (
    <section 
      ref={containerRef}
      className="relative py-40 lg:py-56 overflow-hidden"
    >
      {/* Multi-layer cinematic lighting */}
      <div className="pointer-events-none absolute inset-0">
        {/* Primary spotlight - follows scroll */}
        <motion.div
          className="absolute left-1/2 top-1/2 h-[1200px] w-[1200px] -translate-x-1/2 -translate-y-1/2"
          style={{
            x: spotlightX,
            opacity: spotlightOpacity,
            background: "radial-gradient(ellipse at center, rgba(100, 130, 255, 0.08) 0%, rgba(147, 51, 234, 0.04) 30%, transparent 60%)",
            filter: "blur(80px)",
          }}
        />
        
        {/* Animated ambient orb */}
        <GlowOrb 
          className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" 
          size="1000px"
          color="rgba(59, 130, 246, 0.04)"
          blur="120px"
        />
        
        {/* Soft white from top */}
        <motion.div
          className="absolute left-1/2 top-0 h-[400px] w-[800px] -translate-x-1/2"
          style={{
            background: "radial-gradient(ellipse at center, rgba(255,255,255,0.03) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
          animate={{ opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Deep purple accent at bottom */}
        <motion.div
          className="absolute bottom-0 left-1/2 h-[300px] w-[600px] -translate-x-1/2"
          style={{
            background: "radial-gradient(ellipse at center, rgba(147, 51, 234, 0.04) 0%, transparent 70%)",
            filter: "blur(80px)",
          }}
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.4, 0.7, 0.4],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,rgba(255,255,255,0.018),transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.012),transparent)]" />

      <motion.div 
        className="landing-shell-wide relative"
        style={{ opacity, scale: smoothScale }}
      >
        {/* Large cinematic headline */}
        <Reveal className="text-center mb-16 lg:mb-24">
          <h2 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-semibold tracking-tight">
            <span className="text-white">Intelligence</span>
            <br />
            <motion.span 
              className="bg-gradient-to-r from-white/50 via-white to-white/50 bg-clip-text text-transparent"
              style={{ backgroundSize: "200% 100%" }}
              animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            >
              at your fingertips.
            </motion.span>
          </h2>
        </Reveal>

        {/* Product interface showcase with 3D depth */}
        <motion.div 
          className="relative mx-auto max-w-5xl"
          style={{ y: smoothY }}
        >
          {/* Depth layer - shadow panel behind */}
          <div 
            className="absolute inset-4 -z-10 rounded-3xl"
            style={{
              background: "linear-gradient(180deg, rgba(100,130,255,0.05) 0%, transparent 50%)",
              filter: "blur(40px)",
            }}
          />
          
          {/* Main interface panel */}
          <Reveal delay={0.2}>
            <GlassPanel className="relative" hover={true}>
              {/* Spotlight overlay on panel */}
              <motion.div
                className="pointer-events-none absolute inset-0 rounded-3xl"
                style={{
                  background: "radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.05) 0%, transparent 50%)",
                }}
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
              
              {/* Interface content */}
              <div className="relative p-8 lg:p-12">
                {/* Header bar */}
                <div className="flex items-center justify-between mb-10">
                  <div className="flex items-center gap-3">
                    <motion.div 
                      className="h-3 w-3 rounded-full bg-white/30"
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    <div className="h-3 w-3 rounded-full bg-white/10" />
                    <div className="h-3 w-3 rounded-full bg-white/10" />
                  </div>
                  <motion.div 
                    className="flex items-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.02] px-3 py-1.5 text-[12px] text-zinc-500"
                    whileHover={{ borderColor: "rgba(255,255,255,0.1)" }}
                  >
                    <Sparkles size={12} className="text-blue-400" />
                    <span>AI-Powered</span>
                  </motion.div>
                </div>

                {/* Search interface */}
                <div className="grid lg:grid-cols-5 gap-8">
                  {/* Left: Document list */}
                  <div className="lg:col-span-2 space-y-4">
                    <div className="text-[11px] uppercase tracking-widest text-zinc-600 mb-4">Documents</div>
                    {[
                      { name: "Annual Report 2024.pdf", pages: 48, active: true },
                      { name: "Market Analysis.docx", pages: 24, active: false },
                      { name: "Technical Specs.md", pages: 12, active: false },
                    ].map((doc, i) => (
                      <motion.div
                        key={doc.name}
                        className={`relative flex items-center justify-between rounded-xl p-4 transition-all duration-500 cursor-pointer overflow-hidden ${
                          doc.active 
                            ? "bg-white/[0.06] border border-white/[0.12]" 
                            : "bg-white/[0.02] border border-transparent hover:bg-white/[0.04] hover:border-white/[0.06]"
                        }`}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 + i * 0.1, duration: 0.6, ease: appleEase }}
                      >
                        {/* Active item glow */}
                        {doc.active && (
                          <motion.div
                            className="absolute inset-0"
                            style={{
                              background: "radial-gradient(ellipse at left, rgba(100,130,255,0.1) 0%, transparent 60%)",
                            }}
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                          />
                        )}
                        <div className="relative flex items-center gap-3">
                          <FileText size={14} className={doc.active ? "text-white/80" : "text-zinc-600"} />
                          <span className={`text-[13px] ${doc.active ? "text-white" : "text-zinc-500"}`}>
                            {doc.name}
                          </span>
                        </div>
                        <span className="relative text-[11px] text-zinc-600">{doc.pages}p</span>
                      </motion.div>
                    ))}
                  </div>

                  {/* Right: Query interface */}
                  <div className="lg:col-span-3">
                    <div className="text-[11px] uppercase tracking-widest text-zinc-600 mb-4">Query</div>
                    
                    {/* Search input */}
                    <motion.div 
                      className="flex items-center gap-4 rounded-xl border border-white/[0.08] bg-white/[0.02] px-5 py-4 mb-6 backdrop-blur-sm"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.4, duration: 0.6, ease: appleEase }}
                      whileHover={{ borderColor: "rgba(255,255,255,0.12)" }}
                    >
                      <Search size={16} className="text-zinc-500" />
                      <span className="text-[14px] text-white/90">What is the projected revenue for Q1 2025?</span>
                      <motion.div
                        className="ml-auto"
                        animate={{ rotate: [0, 360] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      >
                        <Zap size={14} className="text-blue-400" />
                      </motion.div>
                    </motion.div>

                    {/* Answer with enhanced styling */}
                    <motion.div 
                      className="relative rounded-xl overflow-hidden"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.5, duration: 0.6, ease: appleEase }}
                    >
                      {/* Answer background with gradient */}
                      <div 
                        className="absolute inset-0"
                        style={{
                          background: "linear-gradient(135deg, rgba(59,130,246,0.08) 0%, rgba(147,51,234,0.04) 50%, rgba(17,17,22,0.8) 100%)",
                        }}
                      />
                      <div className="relative p-6">
                        <p className="text-[15px] text-white/90 leading-relaxed mb-4">
                          Based on the Annual Report 2024, the projected revenue for Q1 2025 is 
                          <span className="text-white font-medium"> $4.2M</span>, representing a 
                          <span className="text-emerald-400"> 18% increase</span> compared to Q1 2024.
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                          <motion.div 
                            className="inline-flex items-center gap-2 rounded-full bg-blue-500/15 px-3 py-1.5 text-[11px] text-blue-400"
                            whileHover={{ backgroundColor: "rgba(59, 130, 246, 0.2)" }}
                          >
                            <FileText size={10} />
                            <span>Annual Report 2024.pdf, page 34</span>
                          </motion.div>
                          <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] px-3 py-1.5 text-[11px] text-zinc-500">
                            <motion.span
                              animate={{ opacity: [0.5, 1, 0.5] }}
                              transition={{ duration: 1.5, repeat: Infinity }}
                            >
                              Confidence: 94%
                            </motion.span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </div>
            </GlassPanel>
          </Reveal>

          {/* Floating decorative elements with depth */}
          <motion.div
            className="absolute -left-12 top-1/4 hidden lg:block"
            animate={{
              y: [-10, 10, -10],
              rotate: [-2, 2, -2],
            }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="relative rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-xl p-4 shadow-2xl">
              {/* Card glow */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/5 to-transparent" />
              <div className="relative text-[11px] text-zinc-500 mb-2">Processing</div>
              <div className="relative flex items-center gap-2">
                <div className="h-1.5 w-20 rounded-full bg-white/[0.06] overflow-hidden">
                  <motion.div 
                    className="h-1.5 rounded-full bg-gradient-to-r from-emerald-400/50 to-emerald-400"
                    initial={{ width: 0 }}
                    whileInView={{ width: "100%" }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.8, duration: 1.5, ease: appleEase }}
                  />
                </div>
                <span className="text-[11px] text-emerald-400">Done</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="absolute -right-12 bottom-1/4 hidden lg:block"
            animate={{
              y: [10, -10, 10],
              rotate: [2, -2, 2],
            }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="relative rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-xl p-4 shadow-2xl">
              {/* Card glow */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/5 to-transparent" />
              <div className="relative text-[11px] text-zinc-500 mb-2">Embeddings</div>
              <div className="relative flex gap-1">
                {[0.8, 0.6, 0.9, 0.4, 0.7, 0.5].map((h, i) => (
                  <motion.div 
                    key={i}
                    className="w-2 rounded-full bg-gradient-to-t from-blue-400/30 to-blue-400/60"
                    initial={{ height: 0 }}
                    whileInView={{ height: `${h * 24}px` }}
                    viewport={{ once: true }}
                    transition={{ delay: 1 + i * 0.1, duration: 0.5, ease: appleEase }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
      
      {/* Bottom gradient fade to next section */}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0b0b0f] to-transparent" />
    </section>
  )
}
