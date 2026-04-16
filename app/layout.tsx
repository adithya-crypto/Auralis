import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Auralis - AI-Powered Document Intelligence',
  description: 'Know your documents instantly. AI-powered Q&A with retrieval-augmented generation. Ask questions, get precise answers with sources.',
  keywords: ['AI', 'document intelligence', 'Q&A', 'RAG', 'retrieval-augmented generation', 'PDF', 'semantic search', 'enterprise AI'],
  authors: [{ name: 'Auralis' }],
  openGraph: {
    title: 'Auralis - AI-Powered Document Intelligence',
    description: 'Know your documents instantly. AI-powered Q&A with retrieval-augmented generation.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#0b0b0f',
  colorScheme: 'dark',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-[#0b0b0f]">
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}
