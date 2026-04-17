"use client"

import { useEffect, useState } from "react"
import { GalleryHome } from "@/components/gallery-home"
import { UploadModalImproved } from "@/components/upload-modal-improved"
import { CodeSnippetModal } from "@/components/code-snippet-modal"

type SubmitMode = null | "design" | "code"

export default function Page() {
  const [mode, setMode] = useState<SubmitMode>(null)
  const open = mode !== null

  // Lock scroll + Esc-to-close while any modal is open
  useEffect(() => {
    if (!open) return
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMode(null)
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <>
      <GalleryHome onSubmit={() => setMode("design")} onSubmitCode={() => setMode("code")} />

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop */}
          <button
            aria-label="Close dialog"
            onClick={() => setMode(null)}
            className="absolute inset-0 bg-neutral-950/75 backdrop-blur-sm animate-in fade-in duration-200"
          />
          {/* Dialog body */}
          <div className="relative w-full max-w-[1320px] max-h-[calc(100vh-2rem)] overflow-auto rounded-2xl shadow-2xl shadow-black/50 animate-in fade-in zoom-in-95 duration-200">
            {mode === "design" && <UploadModalImproved onClose={() => setMode(null)} />}
            {mode === "code" && <CodeSnippetModal onClose={() => setMode(null)} />}
          </div>
        </div>
      )}
    </>
  )
}
