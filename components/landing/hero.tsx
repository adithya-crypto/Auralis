"use client"

import Link from "next/link"
import { ArrowRight, MessageSquare, FileText } from "lucide-react"
import { 
  motion, 
  Float, 
  GlassPanel,
  containerVariants,
  itemVariants,
  scaleIn,
  appleEase
} from "./motion"

export function Hero() {
  return (
    <section className="relative min-h-screen overflow-hidden">
      {/* Cinematic ambient lighting layers */}
      <div className="pointer-events-none absolute inset-0">
        {/* Primary central glow - blue/purple blend */}
        <motion.div
          className="absolute left-1/2 top-1/3 h-[1000px] w-[1000px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(100, 130, 255, 0.045) 0%, rgba(147, 51, 234, 0.02) 42%, transparent 70%)",
            filter: "blur(80px)",
          }}
          animate={{
            scale: [1, 1.08, 1],
            opacity: [0.45, 0.72, 0.45],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Secondary drifting light - right side */}
        <motion.div
          className="absolute right-0 top-1/4 h-[600px] w-[600px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(59, 130, 246, 0.035) 0%, transparent 60%)",
            filter: "blur(100px)",
          }}
          animate={{
            x: [0, 24, 0],
            y: [0, -18, 0],
            scale: [1, 1.08, 1],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Soft white top light - spotlight effect */}
        <motion.div
          className="absolute left-1/4 top-0 h-[500px] w-[800px] -translate-x-1/2"
          style={{
            background: "radial-gradient(ellipse at center, rgba(255, 255, 255, 0.02) 0%, transparent 60%)",
            filter: "blur(60px)",
          }}
          animate={{
            opacity: [0.25, 0.45, 0.25],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Deep purple accent - bottom left */}
        <motion.div
          className="absolute left-0 bottom-1/4 h-[400px] w-[400px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(147, 51, 234, 0.025) 0%, transparent 70%)",
            filter: "blur(80px)",
          }}
          animate={{
            scale: [1, 1.12, 1],
            x: [0, 16, 0],
          }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.012),transparent)]" />

      <div className="landing-shell relative">
        <motion.div 
          className="flex min-h-screen flex-col items-center justify-center pt-16 pb-24"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Badge */}
          <motion.div variants={itemVariants} className="mb-8">
            <motion.div 
              className="relative inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] px-4 py-2 text-[13px] text-zinc-400 backdrop-blur-sm"
              whileHover={{ scale: 1.02, borderColor: "rgba(255,255,255,0.15)" }}
              transition={{ duration: 0.3, ease: appleEase }}
            >
              {/* Badge inner glow on hover */}
              <motion.div 
                className="absolute inset-0 rounded-full opacity-0"
                style={{ background: "radial-gradient(circle, rgba(100,130,255,0.1) 0%, transparent 70%)" }}
                whileHover={{ opacity: 1 }}
              />
              <motion.div 
                className="relative h-1.5 w-1.5 rounded-full bg-emerald-400"
                animate={{ opacity: [1, 0.5, 1], scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className="relative">AI-Powered Document Intelligence</span>
            </motion.div>
          </motion.div>

          {/* Headline with cinematic text */}
          <motion.h1 
            variants={itemVariants}
            className="text-center text-5xl font-semibold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl xl:text-8xl"
          >
            <span className="block text-balance">Know your documents.</span>
            <motion.span 
              className="mt-2 block bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent"
              style={{ backgroundSize: "200% 100%" }}
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            >
              Instantly.
            </motion.span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p 
            variants={itemVariants}
            className="mx-auto mt-8 max-w-md text-center text-[17px] leading-relaxed text-zinc-400 lg:text-lg"
          >
            Ask questions, get precise answers with sources. Powered by retrieval-augmented generation.
          </motion.p>

          {/* CTA Buttons with glow effects */}
          <motion.div 
            variants={itemVariants}
            className="mt-12 flex flex-wrap items-center justify-center gap-4"
          >
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              {/* Button glow backdrop */}
              <motion.div
                className="absolute inset-0 rounded-full opacity-0"
                style={{ 
                  background: "radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)",
                  filter: "blur(20px)",
                }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              />
              <Link
                href="/app"
                className="group relative inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-[14px] font-medium text-[#0a0a0c] transition-shadow duration-500 hover:shadow-[0_0_50px_rgba(255,255,255,0.25)]"
              >
                Open Workspace
                <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <Link
                href="#how-it-works"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] px-7 text-[14px] font-medium text-white backdrop-blur-sm transition-all duration-500 hover:bg-white/[0.06] hover:border-white/[0.15]"
              >
                See How It Works
              </Link>
            </motion.div>
          </motion.div>

          {/* Chat Interface Preview with enhanced glass effect */}
          <motion.div 
            variants={scaleIn}
            className="relative mt-20 w-full max-w-2xl lg:mt-24"
          >
            {/* Spotlight behind interface */}
            <motion.div
              className="absolute inset-0 -z-10"
              style={{
                background: "radial-gradient(ellipse at center, rgba(100,130,255,0.08) 0%, transparent 60%)",
                filter: "blur(60px)",
              }}
              animate={{
                scale: [1, 1.1, 1],
                opacity: [0.5, 0.8, 0.5],
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            
            <Float duration={8} distance={8}>
              <GlassPanel className="p-8" hover={true}>
                {/* Chat Header */}
                <div className="mb-8 flex items-center gap-4">
                  <motion.div 
                    className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-white/10 to-white/5"
                    whileHover={{ scale: 1.05 }}
                  >
                    <MessageSquare size={18} className="text-white/80" />
                    {/* Subtle glow ring */}
                    <motion.div
                      className="absolute inset-0 rounded-2xl"
                      style={{ 
                        boxShadow: "0 0 20px rgba(100,130,255,0.2)",
                        opacity: 0.5
                      }}
                      animate={{ opacity: [0.3, 0.6, 0.3] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    />
                  </motion.div>
                  <div>
                    <h3 className="text-[15px] font-medium text-white">Auralis</h3>
                    <p className="text-[12px] text-zinc-500">Grounded retrieval with citations</p>
                  </div>
                </div>

                {/* Document Pills */}
                <div className="mb-8 flex flex-wrap gap-2">
                  {["Q4-Report.pdf", "Strategy.docx", "Notes.md"].map((doc, i) => (
                    <motion.div 
                      key={doc} 
                      className="inline-flex items-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.02] px-3 py-1.5 text-[12px] text-zinc-500 backdrop-blur-sm"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.2 + i * 0.1, duration: 0.5, ease: appleEase }}
                      whileHover={{ borderColor: "rgba(255,255,255,0.12)", backgroundColor: "rgba(255,255,255,0.04)" }}
                    >
                      <FileText size={11} />
                      <span>{doc}</span>
                    </motion.div>
                  ))}
                </div>

                {/* Chat Messages */}
                <div className="space-y-5">
                  {/* User Message */}
                  <motion.div 
                    className="flex justify-end"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.5, duration: 0.6, ease: appleEase }}
                  >
                    <div className="max-w-[75%] rounded-2xl rounded-br-lg bg-white/[0.08] px-5 py-3 text-[14px] text-white/90 backdrop-blur-sm">
                      What were the key outcomes from Q4?
                    </div>
                  </motion.div>

                  {/* AI Response with enhanced styling */}
                  <motion.div 
                    className="flex justify-start"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.8, duration: 0.6, ease: appleEase }}
                  >
                    <div className="relative max-w-[85%] overflow-hidden rounded-2xl rounded-bl-lg bg-gradient-to-br from-white/[0.06] to-white/[0.02] px-5 py-4 text-[14px] backdrop-blur-sm">
                      {/* Subtle inner glow */}
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent" />
                      <p className="relative text-white/90">Based on the Q4 report, the key outcomes were:</p>
                      <ul className="relative ml-4 mt-3 list-disc space-y-1.5 text-zinc-400">
                        <li>Revenue growth of 23% year-over-year</li>
                        <li>Customer acquisition cost reduced by 15%</li>
                        <li>Expansion into 3 new markets</li>
                      </ul>
                      <motion.div 
                        className="relative mt-4 inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1 text-[11px] text-blue-400"
                        whileHover={{ backgroundColor: "rgba(59, 130, 246, 0.15)" }}
                      >
                        <FileText size={10} />
                        <span>Q4-Report.pdf, page 24</span>
                      </motion.div>
                    </div>
                  </motion.div>
                </div>

                {/* Input Area */}
                <motion.div 
                  className="mt-8 flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-5 py-4 backdrop-blur-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 2.1, duration: 0.5, ease: appleEase }}
                  whileHover={{ borderColor: "rgba(255,255,255,0.1)" }}
                >
                  <input
                    type="text"
                    placeholder="Ask a question..."
                    className="flex-1 bg-transparent text-[14px] text-white placeholder:text-zinc-600 outline-none"
                    disabled
                  />
                  <motion.div 
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#0a0a0c]"
                    whileHover={{ scale: 1.05 }}
                  >
                    <ArrowRight size={14} />
                  </motion.div>
                </motion.div>
              </GlassPanel>
            </Float>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div 
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.5, duration: 1 }}
          >
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="flex flex-col items-center gap-2"
            >
              <span className="text-[11px] uppercase tracking-widest text-zinc-600">Scroll</span>
              <div className="h-8 w-px bg-gradient-to-b from-zinc-500 to-transparent" />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
