"use client"

import { useRef } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { 
  motion, 
  useScroll, 
  useTransform,
  useSpring,
  Reveal,
  appleEase
} from "./motion"

export function FinalCTA() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  const scale = useTransform(scrollYProgress, [0, 0.5], [0.95, 1])
  const opacity = useTransform(scrollYProgress, [0, 0.3], [0.5, 1])
  
  // Spotlight follows scroll
  const spotlightScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 1.2, 1])
  const spotlightOpacity = useTransform(scrollYProgress, [0, 0.4, 0.6, 1], [0.2, 1, 1, 0.4])
  const smoothSpotlightScale = useSpring(spotlightScale, { stiffness: 100, damping: 30 })

  return (
    <section id="cta" ref={containerRef} className="relative py-40 lg:py-56 overflow-hidden">
      {/* Multi-layer cinematic ambient background */}
      <div className="pointer-events-none absolute inset-0">
        {/* Primary central spotlight - animated scale */}
        <motion.div
          className="absolute left-1/2 top-1/2 h-[1200px] w-[1200px] -translate-x-1/2 -translate-y-1/2"
          style={{
            scale: smoothSpotlightScale,
            opacity: spotlightOpacity,
            background: "radial-gradient(circle, rgba(100, 130, 255, 0.1) 0%, rgba(147, 51, 234, 0.05) 30%, transparent 60%)",
            filter: "blur(80px)",
          }}
        />
        
        {/* Animated orbs */}
        {/* Drifting accent lights */}
        <motion.div
          className="absolute left-1/4 top-1/3 h-[400px] w-[400px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(255,255,255,0.02) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
          animate={{
            scale: [1, 1.14, 1],
            x: [0, 22, 0],
            y: [0, -14, 0],
          }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute right-1/4 bottom-1/3 h-[350px] w-[350px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(147,51,234,0.018) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
          animate={{
            scale: [1, 1.16, 1],
            x: [0, -18, 0],
            y: [0, 10, 0],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="absolute inset-x-0 top-0 h-32 bg-[linear-gradient(180deg,rgba(255,255,255,0.018),transparent)]" />

      <motion.div 
        className="landing-shell relative"
        style={{ scale, opacity }}
      >
        <Reveal className="mx-auto max-w-2xl text-center">
          {/* Large cinematic headline */}
          <h2 className="text-5xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl xl:text-8xl">
            <span className="block">Ready to start?</span>
          </h2>

          <p className="mx-auto mt-8 max-w-md text-[17px] text-zinc-400 lg:text-lg lg:mt-10">
            Transform how you interact with documents. Get precise answers instantly.
          </p>

          {/* CTA Buttons with enhanced glow */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4 lg:mt-14">
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              {/* Button glow backdrop */}
              <motion.div
                className="absolute -inset-2 rounded-full opacity-0"
                style={{ 
                  background: "radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)",
                  filter: "blur(20px)",
                }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              />
              <Link
                href="/app"
                className="group relative inline-flex h-14 items-center justify-center gap-2 rounded-full bg-white px-8 text-[15px] font-medium text-[#0a0a0c] transition-shadow duration-500 hover:shadow-[0_0_60px_rgba(255,255,255,0.3)]"
              >
                Open Workspace
                <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <Link
                href="#product"
                className="inline-flex h-14 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.02] px-8 text-[15px] font-medium text-white backdrop-blur-sm transition-all duration-500 hover:bg-white/[0.06] hover:border-white/[0.15]"
              >
                Explore Product
              </Link>
            </motion.div>
          </div>
        </Reveal>
      </motion.div>
      
      {/* Bottom gradient fade */}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.01),transparent)]" />
    </section>
  )
}
