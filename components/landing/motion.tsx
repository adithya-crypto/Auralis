"use client"

import { motion, useScroll, useTransform, useSpring, useInView, AnimatePresence, type Variants } from "framer-motion"
import { useRef, type ReactNode } from "react"

// Apple-style easing - slower and more elegant
export const appleEase = [0.25, 0.1, 0.25, 1] as const

export const hoverTransition = {
  duration: 0.3,
  ease: appleEase,
}

// Slow, cinematic timing
export const slowTransition = {
  duration: 1.2,
  ease: appleEase,
}

export const mediumTransition = {
  duration: 0.9,
  ease: appleEase,
}

// Variants for staggered reveals
export const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
}

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: slowTransition,
  },
}

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: slowTransition,
  },
}

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 1.4, ease: appleEase },
  },
}

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 1.2, ease: appleEase },
  },
}

export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -50 },
  visible: {
    opacity: 1,
    x: 0,
    transition: slowTransition,
  },
}

export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 50 },
  visible: {
    opacity: 1,
    x: 0,
    transition: slowTransition,
  },
}

// ============================================
// CINEMATIC LIGHTING COMPONENTS
// ============================================

// Floating Light Orb - animated radial gradient light source
interface FloatingLightOrbProps {
  className?: string
  size?: string
  color?: string
  blur?: string
  duration?: number
  delay?: number
}

export function FloatingLightOrb({ 
  className = "", 
  size = "600px", 
  color = "rgba(100, 130, 255, 0.04)",
  blur = "120px",
  duration = 12,
  delay = 0
}: FloatingLightOrbProps) {
  return (
    <motion.div
      className={`pointer-events-none absolute rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        filter: `blur(${blur})`,
      }}
      animate={{
        scale: [1, 1.2, 1],
        opacity: [0.5, 0.8, 0.5],
        x: [0, 30, 0],
        y: [0, -20, 0],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
    />
  )
}

// Gradient Wave - animated horizontal gradient band
interface GradientWaveProps {
  className?: string
  colors?: string[]
  height?: string
  duration?: number
}

export function GradientWave({ 
  className = "", 
  colors = ["transparent", "rgba(100, 130, 255, 0.03)", "transparent"],
  height = "200px",
  duration = 20
}: GradientWaveProps) {
  return (
    <motion.div
      className={`pointer-events-none absolute inset-x-0 ${className}`}
      style={{
        height,
        background: `linear-gradient(90deg, ${colors.join(", ")})`,
        backgroundSize: "200% 100%",
      }}
      animate={{
        backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "linear",
      }}
    />
  )
}

// Glow Layer - ambient background glow with optional animation
interface GlowLayerProps {
  className?: string
  color?: string
  intensity?: number
  animated?: boolean
}

export function GlowLayer({ 
  className = "", 
  color = "rgba(100, 130, 255, 0.05)",
  intensity = 1,
  animated = true
}: GlowLayerProps) {
  return (
    <motion.div
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        background: `radial-gradient(ellipse at 50% 50%, ${color} 0%, transparent 60%)`,
        opacity: intensity,
      }}
      animate={animated ? {
        opacity: [intensity * 0.6, intensity, intensity * 0.6],
        scale: [1, 1.05, 1],
      } : undefined}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  )
}

// Particle Field - subtle floating particles
interface ParticleFieldProps {
  count?: number
  className?: string
}

export function ParticleField({ count = 6, className = "" }: ParticleFieldProps) {
  const particles = Array.from({ length: count }, (_, i) => ({
    id: i,
    size: Math.random() * 3 + 2,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    delay: Math.random() * 4,
    duration: 8 + Math.random() * 4,
  }))

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full bg-white/10"
          style={{
            width: particle.size,
            height: particle.size,
            left: particle.left,
            top: particle.top,
          }}
          animate={{
            y: [0, -40, 0],
            x: [0, 15, 0],
            opacity: [0, 0.6, 0],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            ease: "easeInOut",
            delay: particle.delay,
          }}
        />
      ))}
    </div>
  )
}

// Cinematic Spotlight - scroll-aware spotlight effect
interface CinematicSpotlightProps {
  className?: string
  color?: string
  size?: string
}

export function CinematicSpotlight({ 
  className = "", 
  color = "rgba(100, 130, 255, 0.06)",
  size = "1000px"
}: CinematicSpotlightProps) {
  return (
    <motion.div
      className={`pointer-events-none absolute ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(ellipse at center, ${color} 0%, transparent 50%)`,
        filter: "blur(60px)",
      }}
      animate={{
        scale: [1, 1.15, 1],
        opacity: [0.6, 1, 0.6],
      }}
      transition={{
        duration: 10,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  )
}

// Ambient Light Streak - subtle diagonal light streaks
interface LightStreakProps {
  className?: string
  color?: string
  angle?: number
}

export function LightStreak({ 
  className = "", 
  color = "rgba(255, 255, 255, 0.02)",
  angle = 45
}: LightStreakProps) {
  return (
    <motion.div
      className={`pointer-events-none absolute ${className}`}
      style={{
        width: "200%",
        height: "1px",
        background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
        transform: `rotate(${angle}deg)`,
      }}
      animate={{
        x: ["-100%", "100%"],
        opacity: [0, 0.8, 0],
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: "linear",
        repeatDelay: 4,
      }}
    />
  )
}

// ============================================
// GLASS AND DEPTH COMPONENTS
// ============================================

// Glass Panel with enhanced reflections and depth
interface GlassPanelProps {
  children: ReactNode
  className?: string
  hover?: boolean
  depth?: "shallow" | "medium" | "deep" | "soft"
}

export function GlassPanel({ children, className = "", hover = true, depth = "medium" }: GlassPanelProps) {
  const depthStyles = {
    shallow: {
      background: "linear-gradient(135deg, rgba(17,17,22,0.6) 0%, rgba(10,10,12,0.8) 100%)",
      blur: "12px",
    },
    medium: {
      background: "linear-gradient(135deg, rgba(17,17,22,0.75) 0%, rgba(10,10,12,0.92) 100%)",
      blur: "20px",
    },
    deep: {
      background: "linear-gradient(135deg, rgba(17,17,22,0.9) 0%, rgba(10,10,12,0.98) 100%)",
      blur: "30px",
    },
    soft: {
      background: "linear-gradient(135deg, rgba(17,17,22,0.6) 0%, rgba(10,10,12,0.8) 100%)",
      blur: "14px",
    },
  }

  return (
    <motion.div
      className={`relative overflow-hidden rounded-3xl ${className}`}
      style={{
        background: depthStyles[depth].background,
        backdropFilter: `blur(${depthStyles[depth].blur})`,
        WebkitBackdropFilter: `blur(${depthStyles[depth].blur})`,
        border: "1px solid rgba(255,255,255,0.05)",
        boxShadow: "0 4px 30px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)",
      }}
      whileHover={hover ? { 
        boxShadow: "0 8px 60px rgba(100,130,255,0.08), 0 0 100px rgba(100,130,255,0.04), inset 0 1px 0 rgba(255,255,255,0.08)",
        borderColor: "rgba(255,255,255,0.1)",
      } : undefined}
      transition={{ duration: 0.7, ease: appleEase }}
    >
      {/* Top shine reflection */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      {/* Left edge highlight */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-px bg-gradient-to-b from-white/10 via-transparent to-transparent" />
      {children}
    </motion.div>
  )
}

// ============================================
// REVEAL AND ANIMATION WRAPPERS
// ============================================

// Scroll-triggered reveal component
interface RevealProps {
  children: ReactNode
  variants?: Variants
  delay?: number
  className?: string
  once?: boolean
}

export function Reveal({ 
  children, 
  variants = fadeInUp, 
  delay = 0, 
  className = "",
  once = true 
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once, margin: "-80px" })

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={variants}
      transition={{ delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// Parallax wrapper with smoother motion
interface ParallaxProps {
  children: ReactNode
  offset?: number
  className?: string
}

export function Parallax({ children, offset = 40, className = "" }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  })
  
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset])
  const smoothY = useSpring(y, { stiffness: 80, damping: 25 })

  return (
    <motion.div ref={ref} style={{ y: smoothY }} className={className}>
      {children}
    </motion.div>
  )
}

// Floating animation component with subtle movement
interface FloatProps {
  children: ReactNode
  duration?: number
  distance?: number
  className?: string
}

export function Float({ children, duration = 8, distance = 8, className = "" }: FloatProps) {
  return (
    <motion.div
      animate={{
        y: [-distance / 2, distance / 2, -distance / 2],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// Single floating particle
interface ParticleProps {
  className?: string
  size?: number
  delay?: number
}

export function Particle({ className = "", size = 4, delay = 0 }: ParticleProps) {
  return (
    <motion.div
      className={`pointer-events-none absolute rounded-full bg-white/8 ${className}`}
      style={{ width: size, height: size }}
      animate={{ 
        opacity: [0, 0.5, 0],
        y: [20, -30, 20],
        x: [0, 15, 0],
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
    />
  )
}

// Section wrapper with scroll-based opacity and scale
interface SectionRevealProps {
  children: ReactNode
  className?: string
  id?: string
}

export function SectionReveal({ children, className = "", id }: SectionRevealProps) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.25"],
  })
  
  const opacity = useTransform(scrollYProgress, [0, 1], [0, 1])
  const y = useTransform(scrollYProgress, [0, 1], [50, 0])
  
  const smoothOpacity = useSpring(opacity, { stiffness: 80, damping: 25 })
  const smoothY = useSpring(y, { stiffness: 80, damping: 25 })

  return (
    <motion.section
      ref={ref}
      id={id}
      style={{ opacity: smoothOpacity, y: smoothY }}
      className={className}
    >
      {children}
    </motion.section>
  )
}

// Stagger container for child animations
interface StaggerContainerProps {
  children: ReactNode
  className?: string
  delay?: number
}

export function StaggerContainer({ children, className = "", delay = 0 }: StaggerContainerProps) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: "-80px" })

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: 0.08,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// Item for stagger container
interface StaggerItemProps {
  children: ReactNode
  className?: string
}

export function StaggerItem({ children, className = "" }: StaggerItemProps) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: mediumTransition,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// Legacy GlowOrb for backward compatibility
interface GlowOrbProps {
  className?: string
  size?: string
  color?: string
  blur?: string
  animated?: boolean
}

export function GlowOrb({ 
  className = "", 
  size = "500px", 
  color = "rgba(255, 255, 255, 0.03)",
  blur = "100px",
  animated = true
}: GlowOrbProps) {
  return (
    <motion.div
      className={`pointer-events-none absolute rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        filter: `blur(${blur})`,
      }}
      animate={animated ? {
        scale: [1, 1.15, 1],
        opacity: [0.6, 1, 0.6],
      } : undefined}
      transition={{
        duration: 10,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  )
}

export { motion, useScroll, useTransform, useSpring, useInView, AnimatePresence }
