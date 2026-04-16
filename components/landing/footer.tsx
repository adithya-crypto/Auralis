"use client"

import Link from "next/link"
import { motion, Reveal, appleEase } from "./motion"

export function Footer() {
  return (
    <footer className="relative py-12">
      <div className="absolute inset-x-0 top-0 h-20 bg-[linear-gradient(180deg,rgba(255,255,255,0.012),transparent)]" />
      
      <div className="landing-shell">
        <Reveal>
          <div className="flex flex-col items-center justify-between gap-8 sm:flex-row">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <motion.div 
                className="flex h-6 w-6 items-center justify-center rounded-md bg-white"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              >
                <span className="text-[10px] font-semibold text-[#0a0a0c]">A</span>
              </motion.div>
              <span className="text-[13px] font-medium text-white">Auralis</span>
            </Link>

            {/* Links */}
            <div className="flex items-center gap-8">
              <motion.div whileHover={{ y: -1 }} transition={{ duration: 0.2 }}>
                <Link
                  href="/app"
                  className="text-[13px] text-zinc-600 transition-colors duration-300 hover:text-white"
                >
                  Workspace
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -1 }} transition={{ duration: 0.2 }}>
                <Link
                  href="#how-it-works"
                  className="text-[13px] text-zinc-600 transition-colors duration-300 hover:text-white"
                >
                  How it works
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -1 }} transition={{ duration: 0.2 }}>
                <Link
                  href="#cta"
                  className="text-[13px] text-zinc-600 transition-colors duration-300 hover:text-white"
                >
                  Get started
                </Link>
              </motion.div>
            </div>

            {/* Copyright */}
            <p className="text-[12px] text-zinc-700">
              {new Date().getFullYear()} Auralis
            </p>
          </div>
        </Reveal>
      </div>
    </footer>
  )
}
