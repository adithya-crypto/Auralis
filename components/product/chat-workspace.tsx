"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { AlertCircle, ArrowUp, FileText, LoaderCircle, PanelRightOpen } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

import { Skeleton } from "@/components/ui/skeleton"
import { EmptyStateCard, ProductGhostButton, ProductLabel, ProductReveal, ProductSectionHeader, ProductSurface } from "@/components/product/primitives"
import { ApiError, fetchDocuments, queryDocuments } from "@/lib/auralis-api"
import type { ApiErrorState, ChatMessage, DocumentListItem } from "@/types/product"

export function ChatWorkspace() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const threadId = searchParams.get("thread")
  const isNewThread = searchParams.get("new") === "1"
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState("")
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null)
  const [focusMode, setFocusMode] = useState(false)
  const [isBooting, setIsBooting] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [composerNotice, setComposerNotice] = useState<string | null>(null)
  const [workspaceError, setWorkspaceError] = useState<ApiErrorState | null>(null)
  const [readyDocuments, setReadyDocuments] = useState<DocumentListItem[]>([])
  const composerRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setIsBooting(false), 550)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    void loadReadyDocuments()
  }, [])

  useEffect(() => {
    if (isNewThread) {
      setMessages([])
      setSelectedMessageId(null)
      setWorkspaceError(null)
      return
    }

    if (threadId) {
      setMessages([])
      setSelectedMessageId(null)
      setWorkspaceError({
        title: "Conversation not available",
        message: "Thread persistence has not been connected yet, so this conversation cannot be loaded from the URL.",
        retryLabel: "Open empty workspace",
      })
      return
    }

    setMessages([])
    setSelectedMessageId(null)
    setWorkspaceError(null)
  }, [isNewThread, threadId])

  useEffect(() => {
    if (!messages.some((message) => message.id === selectedMessageId)) {
      setSelectedMessageId(messages.at(-1)?.id ?? null)
    }
  }, [messages, selectedMessageId])

  const selectedMessage = useMemo(
    () => messages.find((message) => message.id === selectedMessageId) ?? null,
    [messages, selectedMessageId],
  )
  const sendDisabled = isSubmitting || readyDocuments.length === 0

  async function loadReadyDocuments() {
    try {
      const documents = await fetchDocuments()
      setReadyDocuments(documents.filter((document) => document.status === "ready"))
    } catch (error) {
      setWorkspaceError({
        title: "Workspace unavailable",
        message: error instanceof Error ? error.message : "The backend document library could not be loaded.",
        retryLabel: "Retry workspace",
      })
    }
  }

  async function handleSend() {
    if (sendDisabled) {
      setComposerNotice("At least one ready document is required before you can run a grounded query.")
      return
    }

    const content = draft.trim()
    if (!content) {
      setComposerNotice("Add a question to start a grounded query.")
      return
    }
    if (content.length < 8) {
      setComposerNotice("Add a little more context so the answer can stay grounded.")
      return
    }

    setComposerNotice(null)
    setWorkspaceError(null)

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content,
      createdAt: new Date().toISOString(),
      status: "sent",
    }

    setMessages((current) => [...current, userMessage])
    setSelectedMessageId(userMessage.id)
    setDraft("")
    setIsSubmitting(true)

    try {
      const result = await queryDocuments({
        question: content,
        topK: 5,
      })

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: result.answer,
        createdAt: new Date().toISOString(),
        status: result.answerMode === "provider_unconfigured" ? "error" : "sent",
        citations: result.citations,
      }

      setMessages((current) => [...current, assistantMessage])
      setSelectedMessageId(assistantMessage.id)
      if (result.warning) setComposerNotice(result.warning)
      if (threadId || isNewThread) router.push("/app")
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "The workspace query could not be completed."

      const assistantErrorMessage: ChatMessage = {
        id: `assistant-error-${Date.now()}`,
        role: "assistant",
        content: errorMessage,
        createdAt: new Date().toISOString(),
        status: "error",
        citations: [],
      }

      setMessages((current) => [...current, assistantErrorMessage])
      setSelectedMessageId(assistantErrorMessage.id)

      if (error instanceof ApiError && error.status === 409) {
        setWorkspaceError({
          title: "No ready documents",
          message: errorMessage,
          retryLabel: "Open library",
        })
      } else {
        setWorkspaceError({
          title: "Query failed",
          message: errorMessage,
          retryLabel: "Try again",
        })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  function clearConversation() {
    setMessages([])
    setDraft("")
    setSelectedMessageId(null)
    setComposerNotice(null)
    setWorkspaceError(null)
    if (threadId || isNewThread) router.push("/app?new=1")
  }

  return (
    <div className="space-y-6 pb-8">
      <ProductReveal>
        <ProductSectionHeader
          eyebrow="Workspace"
          title="Grounded conversations, now backed by live retrieval and citations."
          description="The existing workspace shell is connected to the backend query endpoint, so real retrieved evidence and safe fallback answers can render without changing the interface."
        />
      </ProductReveal>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_360px]">
        <ProductReveal delay={0.08}>
          <ProductSurface className="p-5 sm:p-6 lg:p-7" accent="cyan" depth="deep">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-[12px] tracking-[-0.01em] text-zinc-300">
                <AlertCircle size={14} className="text-white/70" />
                {readyDocuments.length} ready document{readyDocuments.length === 1 ? "" : "s"} available
              </div>
              <ProductGhostButton className="h-10 px-4 text-sm" onClick={() => setFocusMode((current) => !current)}>
                <PanelRightOpen size={15} />
                {focusMode ? "Exit focus mode" : "Focus mode"}
              </ProductGhostButton>
            </div>

            <div className={`mt-10 ${focusMode ? "max-w-4xl" : ""}`}>
              {isBooting ? (
                <div className="space-y-5">
                  {[0, 1, 2].map((item) => (
                    <div key={item} className={item === 0 ? "flex justify-end" : "flex justify-start"}>
                      <div className={`space-y-3 ${item === 0 ? "w-[55%]" : "w-[72%]"}`}>
                        <Skeleton className="h-5 w-24 rounded-full bg-white/[0.06]" />
                        <Skeleton className="h-24 w-full rounded-[1.5rem] bg-white/[0.05]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : workspaceError ? (
                <EmptyStateCard
                  title={workspaceError.title}
                  description={workspaceError.message}
                  cta={workspaceError.retryLabel ?? "Open empty workspace"}
                  eyebrow="Unavailable state"
                  note="Backend query service"
                  onCtaClick={() => {
                    if (workspaceError.retryLabel === "Open library") {
                      router.push("/app/library")
                      return
                    }
                    void loadReadyDocuments()
                    router.push("/app")
                  }}
                />
              ) : messages.length === 0 ? (
                <EmptyStateCard
                  title="Start a grounded conversation"
                  description="Ask a question against all ready documents. The backend will return real retrieved citations, even if answer generation is still in safe fallback mode."
                  cta="Open composer"
                  eyebrow="Welcome state"
                  note={readyDocuments.length ? `${readyDocuments.length} documents ready to query` : "No ready documents yet"}
                  onCtaClick={() => {
                    composerRef.current?.focus()
                  }}
                />
              ) : (
                <div className="space-y-6">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={message.role === "user" ? "flex justify-end" : "flex justify-start"}
                    >
                      <div
                        onClick={() => {
                          setSelectedMessageId(message.id)
                        }}
                        className={
                          message.role === "user"
                            ? "max-w-[78%] rounded-[1.55rem] rounded-br-md bg-white px-5 py-4 text-[14px] font-medium leading-7 tracking-[-0.013em] text-[#091019] shadow-[0_16px_36px_rgba(255,255,255,0.12)]"
                            : `max-w-[86%] cursor-pointer rounded-[1.7rem] rounded-bl-md border px-5 py-4 text-[14px] leading-7 tracking-[-0.013em] text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] ${
                                selectedMessageId === message.id
                                  ? "border-white/[0.1] bg-[linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0.035))]"
                                  : "border-white/[0.08] bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))]"
                              }`
                        }
                      >
                        <p>{message.content}</p>
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-zinc-200">
                            <FileText size={10} />
                            {message.role === "assistant"
                              ? message.status === "error"
                                ? "Fallback answer"
                                : "Grounded response"
                              : "Question sent"}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-10 rounded-[1.65rem] border border-white/[0.08] bg-white/[0.03] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              <div className="rounded-[1.25rem] border border-white/[0.06] bg-[linear-gradient(180deg,rgba(8,10,14,0.66),rgba(8,10,14,0.28))] px-4 py-4">
                <ProductLabel className="text-[0.68rem]">Ask Auralis</ProductLabel>
                <textarea
                  ref={composerRef}
                  value={draft}
                  onChange={(event) => {
                    setDraft(event.target.value)
                    if (composerNotice) setComposerNotice(null)
                  }}
                  placeholder="Ask a question against the indexed document set."
                  className="mt-3 min-h-24 w-full resize-none bg-transparent text-[15px] leading-7 tracking-[-0.015em] text-zinc-300 outline-none placeholder:text-zinc-500"
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-[12px] text-zinc-400">
                    {readyDocuments.length ? "Querying ready docs" : "No indexed docs"}
                  </div>
                  <ProductGhostButton className="h-10 px-3 text-[12px] text-zinc-300" onClick={clearConversation}>
                    Clear
                  </ProductGhostButton>
                </div>
                <button
                  type="button"
                  disabled={sendDisabled}
                  onClick={() => void handleSend()}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-[#091019] transition-all duration-700 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? <LoaderCircle size={15} className="animate-spin" /> : null}
                  Ask now
                  <ArrowUp size={15} />
                </button>
              </div>
              {composerNotice ? (
                <div className="mt-3 rounded-[1rem] border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-zinc-400">
                  {composerNotice}
                </div>
              ) : null}
            </div>
          </ProductSurface>
        </ProductReveal>

        <ProductReveal delay={0.12} className={`space-y-6 ${focusMode ? "xl:hidden" : ""}`}>
          <ProductSurface className="p-5" accent="blue" depth="medium">
            <div className="flex items-center justify-between gap-3">
              <div>
                <ProductLabel>Sources</ProductLabel>
                <h2 className="mt-3 text-[1.4rem] font-semibold tracking-[-0.045em] text-white">Evidence panel</h2>
              </div>
              <div className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-zinc-400">
                {selectedMessage?.citations?.length ?? 0} linked citations
              </div>
            </div>

            {selectedMessage?.citations?.length ? (
              <div className="mt-5 space-y-3">
                {selectedMessage.citations.map((citation) => (
                  <div
                    key={citation.id}
                    className="w-full rounded-[1.35rem] border border-white/[0.06] bg-[linear-gradient(180deg,rgba(255,255,255,0.045),rgba(255,255,255,0.025))] p-4 text-left"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium tracking-[-0.012em] text-white">{citation.title}</div>
                        <div className="mt-1 text-[11px] uppercase tracking-[0.16em] text-zinc-500">{citation.location}</div>
                      </div>
                      {citation.confidence ? (
                        <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-emerald-200">
                          {citation.confidence}
                        </div>
                      ) : null}
                    </div>
                    <div className="mt-3 rounded-[1rem] border border-white/[0.05] bg-[#0b1119]/80 px-3 py-3 text-sm leading-6 text-zinc-300">
                      {citation.excerpt}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-[1.35rem] border border-white/[0.06] bg-white/[0.03] p-4 text-sm leading-7 text-zinc-400">
                Ask a question to see retrieved backend citations here.
              </div>
            )}
          </ProductSurface>

          <EmptyStateCard
            title="Grounded responses only"
            description="If the LLM provider is not configured, the backend still returns evidence-backed citations and a safe fallback explanation instead of fabricating an answer."
            cta="Stay in workspace"
          />
        </ProductReveal>
      </div>
    </div>
  )
}
