"use client"

import type React from "react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  X,
  Upload,
  Square,
  ArrowRight,
  Type,
  MousePointer2,
  Plus,
  Trash2,
  Layers,
  Tag,
  Sparkles,
  ImageIcon,
  Video,
  Check,
  Smartphone,
  AppWindow,
  Globe,
  GripVertical,
  Pencil,
} from "lucide-react"

/* ---------- Types ---------- */

type ScreenType = "ios" | "android" | "web" | "website"
type Tool = "select" | "rect" | "arrow" | "text"

type Annotation = {
  id: string
  /** normalized 0-1 coords relative to the canvas image */
  x: number
  y: number
  w: number
  h: number
  color: string
  label: string
  tool: Tool
}

type Screen = {
  id: string
  name: string
  src: string | null
  kind: "image" | "video"
  category: string
  tags: string[]
  annotations: Annotation[]
}

/* ---------- Constants ---------- */

const STROKE_COLORS = [
  { name: "red", hex: "#ef4444" },
  { name: "blue", hex: "#3b82f6" },
  { name: "green", hex: "#10b981" },
  { name: "amber", hex: "#f59e0b" },
  { name: "white", hex: "#ffffff" },
]

const CATEGORY_OPTIONS = [
  "Dashboard",
  "Onboarding",
  "Settings",
  "Notification",
  "Checkout",
  "Pricing",
  "Profile",
  "Search",
]

const TAG_SUGGESTIONS = ["Analytics", "Form", "Modal", "Empty state", "CTA", "Navigation", "Pricing", "Filters"]

const uid = () => Math.random().toString(36).slice(2, 9)

const initialScreens: Screen[] = [
  {
    id: "s1",
    name: "Dashboard",
    src: "/sample-screen-1.jpg",
    kind: "image",
    category: "Dashboard",
    tags: ["Analytics"],
    annotations: [
      { id: uid(), x: 0.1, y: 0.14, w: 0.32, h: 0.18, color: "red", label: "Hero", tool: "rect" },
      { id: uid(), x: 0.66, y: 0.72, w: 0.22, h: 0.1, color: "red", label: "Primary CTA", tool: "rect" },
    ],
  },
  {
    id: "s2",
    name: "Onboarding",
    src: "/sample-screen-2.jpg",
    kind: "image",
    category: "Onboarding",
    tags: ["Sign up", "Form"],
    annotations: [{ id: uid(), x: 0.25, y: 0.4, w: 0.5, h: 0.15, color: "blue", label: "Primary field", tool: "rect" }],
  },
  {
    id: "s3",
    name: "Settings",
    src: "/sample-screen-3.jpg",
    kind: "image",
    category: "Settings",
    tags: ["Preferences"],
    annotations: [],
  },
]

/* ---------- Main component ---------- */

export function UploadModalImproved({ onClose }: { onClose?: () => void } = {}) {
  const [mode, setMode] = useState<"screen" | "flow">("flow")
  const [screens, setScreens] = useState<Screen[]>(initialScreens)
  const [activeId, setActiveId] = useState<string>("s1")
  const [platform, setPlatform] = useState<ScreenType>("website")
  const [panel, setPanel] = useState<"details" | "annotate">("details")
  const [tool, setTool] = useState<Tool>("rect")
  const [stroke, setStroke] = useState("red")
  const [isPublic, setIsPublic] = useState(true)
  const [selectedAnnoId, setSelectedAnnoId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const active = screens.find((s) => s.id === activeId) ?? screens[0]
  const totalAnnotations = useMemo(() => screens.reduce((n, s) => n + s.annotations.length, 0), [screens])

  /* ---- transient toast ---- */
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 1800)
    return () => clearTimeout(t)
  }, [toast])

  /* ---- keyboard shortcuts ---- */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA") return
      if (e.key === "v") setTool("select")
      else if (e.key === "r") setTool("rect")
      else if (e.key === "a") setTool("arrow")
      else if (e.key === "t") setTool("text")
      else if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedAnnoId) deleteAnnotation(selectedAnnoId)
      } else if (e.key === "ArrowRight") {
        const idx = screens.findIndex((s) => s.id === activeId)
        if (idx < screens.length - 1) setActiveId(screens[idx + 1].id)
      } else if (e.key === "ArrowLeft") {
        const idx = screens.findIndex((s) => s.id === activeId)
        if (idx > 0) setActiveId(screens[idx - 1].id)
      }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screens, activeId, selectedAnnoId])

  /* ---- screen ops ---- */
  const addScreenFromFile = (file: File) => {
    const url = URL.createObjectURL(file)
    const isVideo = file.type.startsWith("video/")
    const next: Screen = {
      id: uid(),
      name: file.name.replace(/\.[^.]+$/, "") || `Screen ${screens.length + 1}`,
      src: url,
      kind: isVideo ? "video" : "image",
      category: "Dashboard",
      tags: [],
      annotations: [],
    }
    setScreens((prev) => [...prev, next])
    setActiveId(next.id)
    if (mode === "screen") setMode("flow")
    setToast(`Added ${file.name}`)
  }

  const addEmptyScreen = () => {
    const next: Screen = {
      id: uid(),
      name: `Screen ${screens.length + 1}`,
      src: null,
      kind: "image",
      category: "Dashboard",
      tags: [],
      annotations: [],
    }
    setScreens((prev) => [...prev, next])
    setActiveId(next.id)
    if (mode === "screen") setMode("flow")
  }

  const removeScreen = (id: string) => {
    const idx = screens.findIndex((s) => s.id === id)
    const next = screens.filter((s) => s.id !== id)
    setScreens(next)
    if (activeId === id && next.length > 0) {
      setActiveId(next[Math.max(0, idx - 1)].id)
    }
  }

  const reorderScreens = (fromId: string, toId: string) => {
    if (fromId === toId) return
    const from = screens.findIndex((s) => s.id === fromId)
    const to = screens.findIndex((s) => s.id === toId)
    if (from === -1 || to === -1) return
    const next = [...screens]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    setScreens(next)
  }

  const updateActive = (patch: Partial<Screen>) => {
    setScreens((prev) => prev.map((s) => (s.id === activeId ? { ...s, ...patch } : s)))
  }

  const toggleTag = (tag: string) => {
    if (!active) return
    const has = active.tags.includes(tag)
    updateActive({ tags: has ? active.tags.filter((t) => t !== tag) : [...active.tags, tag] })
  }

  const addTag = (tag: string) => {
    if (!active || !tag.trim()) return
    if (active.tags.includes(tag)) return
    updateActive({ tags: [...active.tags, tag.trim()] })
  }

  /* ---- annotation ops ---- */
  const addAnnotation = (a: Omit<Annotation, "id" | "label">) => {
    const id = uid()
    const label = `Element ${active.annotations.length + 1}`
    const anno: Annotation = { ...a, id, label }
    setScreens((prev) =>
      prev.map((s) => (s.id === activeId ? { ...s, annotations: [...s.annotations, anno] } : s)),
    )
    setSelectedAnnoId(id)
    setPanel("annotate")
  }

  const updateAnnotation = (id: string, patch: Partial<Annotation>) => {
    setScreens((prev) =>
      prev.map((s) =>
        s.id === activeId ? { ...s, annotations: s.annotations.map((a) => (a.id === id ? { ...a, ...patch } : a)) } : s,
      ),
    )
  }

  const deleteAnnotation = (id: string) => {
    setScreens((prev) =>
      prev.map((s) => (s.id === activeId ? { ...s, annotations: s.annotations.filter((a) => a.id !== id) } : s)),
    )
    setSelectedAnnoId((curr) => (curr === id ? null : curr))
  }

  /* ---- render ---- */
  return (
    <div className="w-full max-w-[1400px] mx-auto bg-neutral-950 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl relative">
      {/* Header */}
      <header className="flex items-center justify-between gap-4 px-6 py-4 border-b border-neutral-900">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 grid place-items-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-neutral-100 leading-tight truncate">
              Upload Design Inspiration
            </h2>
            <p className="text-xs text-neutral-500 truncate">
              {screens.length} {screens.length === 1 ? "screen" : "screens"} · {totalAnnotations} annotations
            </p>
          </div>
        </div>

        <div className="flex items-center bg-neutral-900 rounded-full p-1 border border-neutral-800">
          <button
            onClick={() => setMode("screen")}
            className={`px-4 py-1.5 text-xs font-medium rounded-full transition-colors ${
              mode === "screen" ? "bg-neutral-100 text-neutral-900" : "text-neutral-400 hover:text-neutral-200"
            }`}
          >
            Single Screen
          </button>
          <button
            onClick={() => setMode("flow")}
            className={`px-4 py-1.5 text-xs font-medium rounded-full transition-colors flex items-center gap-1.5 ${
              mode === "flow" ? "bg-neutral-100 text-neutral-900" : "text-neutral-400 hover:text-neutral-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Flow ({screens.length})
          </button>
        </div>

  <button
  onClick={onClose}
  className="p-1.5 rounded-md text-neutral-400 hover:text-neutral-100 hover:bg-neutral-900"
  aria-label="Close"
  >
  <X className="w-5 h-5" />
  </button>
      </header>

      <div className="grid grid-cols-[1fr_340px] min-h-[640px]">
        {/* Canvas column */}
        <div className="flex flex-col">
          <div className="flex-1 relative bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.02),transparent_60%)] p-6">
            {!active || !active.src ? (
              <EmptyCanvas
                onFiles={(files) => files.forEach(addScreenFromFile)}
                onDemo={() => updateActive({ src: "/sample-screen-1.jpg", kind: "image" })}
              />
            ) : (
              <FilledCanvas
                screen={active}
                tool={tool}
                setTool={setTool}
                stroke={stroke}
                setStroke={setStroke}
                selectedId={selectedAnnoId}
                setSelectedId={setSelectedAnnoId}
                onAddAnnotation={addAnnotation}
                onDeleteAnnotation={deleteAnnotation}
              />
            )}
          </div>

          {mode === "flow" && (
            <Filmstrip
              screens={screens}
              activeId={activeId}
              setActiveId={setActiveId}
              onRemove={removeScreen}
              onAdd={addEmptyScreen}
              onFiles={(files) => files.forEach(addScreenFromFile)}
              onReorder={reorderScreens}
            />
          )}
        </div>

        {/* Right panel */}
        <aside className="border-l border-neutral-900 flex flex-col">
          <div className="flex border-b border-neutral-900">
            <PanelTab active={panel === "details"} onClick={() => setPanel("details")} icon={Tag}>
              Details
            </PanelTab>
            <PanelTab active={panel === "annotate"} onClick={() => setPanel("annotate")} icon={Square}>
              Annotate
              {active.annotations.length > 0 && (
                <span className="ml-1.5 text-[10px] bg-emerald-500/15 text-emerald-400 rounded-full px-1.5 py-0.5">
                  {active.annotations.length}
                </span>
              )}
            </PanelTab>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {panel === "details" ? (
              <DetailsPanel
                active={active}
                updateActive={updateActive}
                platform={platform}
                setPlatform={setPlatform}
                isPublic={isPublic}
                setIsPublic={setIsPublic}
                toggleTag={toggleTag}
                addTag={addTag}
              />
            ) : (
              <AnnotatePanel
                active={active}
                stroke={stroke}
                setStroke={setStroke}
                selectedId={selectedAnnoId}
                setSelectedId={setSelectedAnnoId}
                onRename={(id, label) => updateAnnotation(id, { label })}
                onRecolor={(id, color) => updateAnnotation(id, { color })}
                onDelete={deleteAnnotation}
              />
            )}
          </div>
        </aside>
      </div>

      {/* Footer */}
      <footer className="flex items-center justify-between gap-3 px-6 py-3.5 border-t border-neutral-900 bg-neutral-950">
        <p className="text-xs text-neutral-500 hidden md:block">
          <kbd className="text-[10px] bg-neutral-900 border border-neutral-800 rounded px-1.5 py-0.5 text-neutral-300">
            R
          </kbd>{" "}
          rectangle{" · "}
          <kbd className="text-[10px] bg-neutral-900 border border-neutral-800 rounded px-1.5 py-0.5 text-neutral-300">
            V
          </kbd>{" "}
          select{" · "}
          <kbd className="text-[10px] bg-neutral-900 border border-neutral-800 rounded px-1.5 py-0.5 text-neutral-300">
            ←/→
          </kbd>{" "}
          change screen
        </p>
        <div className="flex items-center gap-2 ml-auto">
          <button
            onClick={onClose}
            className="text-sm text-neutral-300 px-4 py-2 rounded-md hover:bg-neutral-900"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              setToast(`Saved ${screens.length} ${screens.length === 1 ? "screen" : "screens"}`)
              setTimeout(() => onClose?.(), 900)
            }}
            className="text-sm font-medium text-neutral-950 bg-emerald-400 hover:bg-emerald-300 px-4 py-2 rounded-md flex items-center gap-2 transition-colors"
          >
            <Check className="w-4 h-4" />
            Save {mode === "flow" ? "Flow" : "Screen"}
          </button>
        </div>
      </footer>

      {/* Toast */}
      {toast && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-neutral-900 border border-neutral-800 rounded-full px-4 py-2 text-xs text-neutral-100 shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  )
}

/* ---------- Canvas: empty ---------- */

function EmptyCanvas({ onFiles, onDemo }: { onFiles: (f: File[]) => void; onDemo: () => void }) {
  const [drag, setDrag] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDrag(false)
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/"))
    if (files.length) onFiles(files)
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDrag(true)
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={onDrop}
      className={`h-full min-h-[500px] rounded-xl border-2 border-dashed grid place-items-center transition-colors ${
        drag ? "border-emerald-400 bg-emerald-400/5" : "border-neutral-800 bg-neutral-900/20"
      }`}
    >
      <div className="flex flex-col items-center text-center max-w-sm px-6">
        <div className="w-14 h-14 rounded-2xl bg-neutral-900 grid place-items-center mb-4">
          <Upload className={`w-6 h-6 ${drag ? "text-emerald-400" : "text-neutral-300"}`} />
        </div>
        <h3 className="text-lg font-semibold text-neutral-100">
          {drag ? "Drop to upload" : "Drop your design here"}
        </h3>
        <p className="text-sm text-neutral-400 mt-1 leading-relaxed">
          Images or videos, up to 25MB. You can add multiple screens and annotate each one.
        </p>
        <div className="flex items-center gap-2 mt-5">
          <button
            onClick={() => inputRef.current?.click()}
            className="bg-neutral-100 text-neutral-900 text-sm font-medium px-4 py-2 rounded-md hover:bg-white flex items-center gap-2"
          >
            <ImageIcon className="w-4 h-4" />
            Browse files
          </button>
          <button
            onClick={onDemo}
            className="border border-neutral-800 text-neutral-200 text-sm font-medium px-4 py-2 rounded-md hover:bg-neutral-900 flex items-center gap-2"
          >
            <Video className="w-4 h-4" />
            Use demo
          </button>
        </div>
        <p className="text-[11px] text-neutral-600 mt-4">PNG, JPG, MP4, WebM</p>

        <input
          ref={inputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? [])
            if (files.length) onFiles(files)
            e.currentTarget.value = ""
          }}
        />
      </div>
    </div>
  )
}

/* ---------- Canvas: filled w/ real drawing ---------- */

function FilledCanvas({
  screen,
  tool,
  setTool,
  stroke,
  setStroke,
  selectedId,
  setSelectedId,
  onAddAnnotation,
  onDeleteAnnotation,
}: {
  screen: Screen
  tool: Tool
  setTool: (t: Tool) => void
  stroke: string
  setStroke: (s: string) => void
  selectedId: string | null
  setSelectedId: (id: string | null) => void
  onAddAnnotation: (a: Omit<Annotation, "id" | "label">) => void
  onDeleteAnnotation: (id: string) => void
}) {
  const surfaceRef = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState<{ x: number; y: number; w: number; h: number } | null>(null)
  const drawingRef = useRef<{ startX: number; startY: number } | null>(null)

  const strokeHex = (name: string) => STROKE_COLORS.find((c) => c.name === name)?.hex ?? "#ef4444"

  const getRelativePoint = (clientX: number, clientY: number) => {
    const rect = surfaceRef.current!.getBoundingClientRect()
    return {
      x: Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (clientY - rect.top) / rect.height)),
    }
  }

  const onSurfaceMouseDown = (e: React.MouseEvent) => {
    if (tool === "select") {
      setSelectedId(null)
      return
    }
    const p = getRelativePoint(e.clientX, e.clientY)
    drawingRef.current = { startX: p.x, startY: p.y }
    setDraft({ x: p.x, y: p.y, w: 0, h: 0 })
  }

  const onSurfaceMouseMove = (e: React.MouseEvent) => {
    if (!drawingRef.current) return
    const p = getRelativePoint(e.clientX, e.clientY)
    const s = drawingRef.current
    setDraft({
      x: Math.min(s.startX, p.x),
      y: Math.min(s.startY, p.y),
      w: Math.abs(p.x - s.startX),
      h: Math.abs(p.y - s.startY),
    })
  }

  const onSurfaceMouseUp = () => {
    if (!drawingRef.current || !draft) {
      drawingRef.current = null
      setDraft(null)
      return
    }
    // minimum size threshold so accidental clicks don't create boxes
    if (draft.w > 0.015 && draft.h > 0.015) {
      onAddAnnotation({
        x: draft.x,
        y: draft.y,
        w: draft.w,
        h: draft.h,
        color: stroke,
        tool,
      })
    }
    drawingRef.current = null
    setDraft(null)
  }

  const cursor =
    tool === "select" ? "cursor-default" : tool === "text" ? "cursor-text" : "cursor-crosshair"

  return (
    <div className="h-full min-h-[500px] relative rounded-xl overflow-hidden bg-neutral-900 border border-neutral-800">
      {/* media */}
      {screen.kind === "video" ? (
        <video
          src={screen.src ?? undefined}
          className="w-full h-full object-cover"
          controls
          playsInline
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={screen.src ?? "/placeholder.svg"}
          alt={screen.name}
          className="w-full h-full object-cover select-none pointer-events-none"
          draggable={false}
        />
      )}

      {/* drawing surface */}
      <div
        ref={surfaceRef}
        onMouseDown={onSurfaceMouseDown}
        onMouseMove={onSurfaceMouseMove}
        onMouseUp={onSurfaceMouseUp}
        onMouseLeave={onSurfaceMouseUp}
        className={`absolute inset-0 ${cursor} ${screen.kind === "video" ? "pointer-events-none" : ""}`}
      >
        {/* existing annotations */}
        {screen.annotations.map((a) => {
          const hex = strokeHex(a.color)
          const isSelected = a.id === selectedId
          return (
            <div
              key={a.id}
              onMouseDown={(e) => {
                if (tool !== "select") return
                e.stopPropagation()
                setSelectedId(a.id)
              }}
              className="absolute rounded group"
              style={{
                left: `${a.x * 100}%`,
                top: `${a.y * 100}%`,
                width: `${a.w * 100}%`,
                height: `${a.h * 100}%`,
                border: `2px solid ${hex}`,
                boxShadow: isSelected ? `0 0 0 3px ${hex}55` : `0 0 0 2px ${hex}22`,
                cursor: tool === "select" ? "pointer" : "inherit",
              }}
            >
              <span
                className="absolute -top-6 left-0 text-[10px] font-medium px-1.5 py-0.5 rounded whitespace-nowrap"
                style={{ background: hex, color: "#0a0a0a" }}
              >
                {a.label}
              </span>
              {isSelected && (
                <button
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={() => onDeleteAnnotation(a.id)}
                  className="absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-neutral-900 border border-neutral-700 text-neutral-300 hover:text-red-400 grid place-items-center"
                  aria-label="Delete annotation"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          )
        })}

        {/* live draft */}
        {draft && (
          <div
            className="absolute rounded pointer-events-none"
            style={{
              left: `${draft.x * 100}%`,
              top: `${draft.y * 100}%`,
              width: `${draft.w * 100}%`,
              height: `${draft.h * 100}%`,
              border: `2px dashed ${strokeHex(stroke)}`,
              background: `${strokeHex(stroke)}18`,
            }}
          />
        )}
      </div>

      {/* Floating contextual toolbar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-neutral-950/90 backdrop-blur border border-neutral-800 rounded-full px-1.5 py-1.5 shadow-lg">
        <ToolButton active={tool === "select"} onClick={() => setTool("select")} label="Select (V)">
          <MousePointer2 className="w-4 h-4" />
        </ToolButton>
        <ToolButton active={tool === "rect"} onClick={() => setTool("rect")} label="Rectangle (R)">
          <Square className="w-4 h-4" />
        </ToolButton>
        <ToolButton active={tool === "arrow"} onClick={() => setTool("arrow")} label="Arrow (A)">
          <ArrowRight className="w-4 h-4" />
        </ToolButton>
        <ToolButton active={tool === "text"} onClick={() => setTool("text")} label="Text (T)">
          <Type className="w-4 h-4" />
        </ToolButton>

        <div className="w-px h-5 bg-neutral-800 mx-1" />

        <div className="flex items-center gap-1 px-1">
          {STROKE_COLORS.map((c) => (
            <button
              key={c.name}
              onClick={() => setStroke(c.name)}
              style={{ backgroundColor: c.hex }}
              className={`w-5 h-5 rounded-full border transition-transform ${
                stroke === c.name
                  ? "ring-2 ring-offset-2 ring-offset-neutral-950 ring-neutral-200 scale-110"
                  : "border-neutral-700"
              }`}
              aria-label={c.name}
            />
          ))}
        </div>
      </div>

      {/* Screen name pill */}
      <div className="absolute bottom-4 left-4 bg-neutral-950/90 backdrop-blur border border-neutral-800 rounded-md px-3 py-1.5 text-xs text-neutral-200 flex items-center gap-2">
        {screen.kind === "video" ? <Video className="w-3.5 h-3.5" /> : <ImageIcon className="w-3.5 h-3.5" />}
        {screen.name}
      </div>

      {/* Hint pill */}
      {tool !== "select" && screen.annotations.length === 0 && (
        <div className="absolute bottom-4 right-4 bg-neutral-950/90 backdrop-blur border border-neutral-800 rounded-md px-3 py-1.5 text-[11px] text-neutral-400">
          Click and drag on the image to draw
        </div>
      )}
    </div>
  )
}

function ToolButton({
  active,
  onClick,
  label,
  children,
}: {
  active?: boolean
  onClick: () => void
  label: string
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`w-8 h-8 grid place-items-center rounded-full transition-colors ${
        active ? "bg-neutral-100 text-neutral-900" : "text-neutral-300 hover:bg-neutral-800"
      }`}
    >
      {children}
    </button>
  )
}

/* ---------- Filmstrip w/ drag & drop reorder and file drop ---------- */

function Filmstrip({
  screens,
  activeId,
  setActiveId,
  onRemove,
  onAdd,
  onFiles,
  onReorder,
}: {
  screens: Screen[]
  activeId: string
  setActiveId: (id: string) => void
  onRemove: (id: string) => void
  onAdd: () => void
  onFiles: (files: File[]) => void
  onReorder: (fromId: string, toId: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOverId, setDragOverId] = useState<string | null>(null)
  const [fileDrag, setFileDrag] = useState(false)

  return (
    <div
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes("Files")) {
          e.preventDefault()
          setFileDrag(true)
        }
      }}
      onDragLeave={() => setFileDrag(false)}
      onDrop={(e) => {
        if (e.dataTransfer.files.length) {
          e.preventDefault()
          setFileDrag(false)
          const files = Array.from(e.dataTransfer.files).filter(
            (f) => f.type.startsWith("image/") || f.type.startsWith("video/"),
          )
          if (files.length) onFiles(files)
        }
      }}
      className={`border-t border-neutral-900 bg-neutral-950 px-4 py-3 transition-colors ${
        fileDrag ? "bg-emerald-400/5" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="w-20 shrink-0">
          <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">Flow Order</p>
          <p className="text-[10px] text-neutral-600 mt-0.5">Drag to reorder</p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {screens.map((s, i) => (
            <ScreenThumb
              key={s.id}
              index={i + 1}
              screen={s}
              active={s.id === activeId}
              isDropTarget={dragOverId === s.id}
              onClick={() => setActiveId(s.id)}
              onRemove={() => onRemove(s.id)}
              onDragStart={(e) => {
                e.dataTransfer.setData("text/plain", s.id)
                e.dataTransfer.effectAllowed = "move"
              }}
              onDragOver={(e) => {
                if (!e.dataTransfer.types.includes("Files")) {
                  e.preventDefault()
                  setDragOverId(s.id)
                }
              }}
              onDragLeave={() => setDragOverId((id) => (id === s.id ? null : id))}
              onDrop={(e) => {
                const fromId = e.dataTransfer.getData("text/plain")
                if (fromId) {
                  e.preventDefault()
                  onReorder(fromId, s.id)
                }
                setDragOverId(null)
              }}
            />
          ))}

          <button
            onClick={() => inputRef.current?.click()}
            className="shrink-0 w-24 h-20 rounded-lg border border-dashed border-neutral-800 text-neutral-400 hover:text-neutral-100 hover:border-neutral-700 hover:bg-neutral-900/40 transition-colors grid place-items-center"
          >
            <div className="flex flex-col items-center gap-1">
              <Upload className="w-4 h-4" />
              <span className="text-[11px] font-medium">Upload</span>
            </div>
          </button>

          <button
            onClick={onAdd}
            className="shrink-0 w-24 h-20 rounded-lg border border-dashed border-neutral-800 text-neutral-400 hover:text-neutral-100 hover:border-neutral-700 hover:bg-neutral-900/40 transition-colors grid place-items-center"
          >
            <div className="flex flex-col items-center gap-1">
              <Plus className="w-4 h-4" />
              <span className="text-[11px] font-medium">Blank</span>
            </div>
          </button>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? [])
          if (files.length) onFiles(files)
          e.currentTarget.value = ""
        }}
      />
    </div>
  )
}

function ScreenThumb({
  index,
  screen,
  active,
  isDropTarget,
  onClick,
  onRemove,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
}: {
  index: number
  screen: Screen
  active: boolean
  isDropTarget: boolean
  onClick: () => void
  onRemove: () => void
  onDragStart: (e: React.DragEvent) => void
  onDragOver: (e: React.DragEvent) => void
  onDragLeave: () => void
  onDrop: (e: React.DragEvent) => void
}) {
  return (
    <div
      className="relative group shrink-0"
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <button
        onClick={onClick}
        className={`w-24 h-20 rounded-lg overflow-hidden border transition-all text-left ${
          active
            ? "border-emerald-400 ring-2 ring-emerald-400/30"
            : isDropTarget
              ? "border-emerald-400/60"
              : "border-neutral-800 hover:border-neutral-700"
        }`}
      >
        {screen.src ? (
          screen.kind === "video" ? (
            <video src={screen.src} className="w-full h-full object-cover" muted />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={screen.src || "/placeholder.svg"} alt={screen.name} className="w-full h-full object-cover" />
          )
        ) : (
          <div className="w-full h-full bg-neutral-900 grid place-items-center">
            <ImageIcon className="w-4 h-4 text-neutral-600" />
          </div>
        )}
      </button>

      <span className="absolute top-1 left-1 text-[10px] font-semibold bg-neutral-950/80 text-neutral-200 rounded px-1.5 py-0.5 flex items-center gap-1">
        <GripVertical className="w-2.5 h-2.5 text-neutral-500" />
        {index}
      </span>

      {screen.annotations.length > 0 && (
        <span className="absolute bottom-1 left-1 text-[10px] font-medium bg-emerald-500/90 text-neutral-950 rounded-full px-1.5">
          {screen.annotations.length}
        </span>
      )}

      {screen.kind === "video" && (
        <span className="absolute bottom-1 right-1 text-[10px] bg-neutral-950/80 text-neutral-200 rounded px-1 py-0.5">
          <Video className="w-3 h-3" />
        </span>
      )}

      <button
        onClick={(e) => {
          e.stopPropagation()
          onRemove()
        }}
        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-neutral-900 border border-neutral-700 text-neutral-300 hover:text-red-400 grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity"
        aria-label="Remove screen"
      >
        <Trash2 className="w-3 h-3" />
      </button>
    </div>
  )
}

/* ---------- Right panel ---------- */

function PanelTab({
  active,
  onClick,
  icon: Icon,
  children,
}: {
  active: boolean
  onClick: () => void
  icon: React.ComponentType<{ className?: string }>
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-medium border-b-2 transition-colors ${
        active ? "border-neutral-100 text-neutral-100" : "border-transparent text-neutral-500 hover:text-neutral-300"
      }`}
    >
      <Icon className="w-4 h-4" />
      {children}
    </button>
  )
}

function DetailsPanel({
  active,
  updateActive,
  platform,
  setPlatform,
  isPublic,
  setIsPublic,
  toggleTag,
  addTag,
}: {
  active: Screen
  updateActive: (p: Partial<Screen>) => void
  platform: ScreenType
  setPlatform: (p: ScreenType) => void
  isPublic: boolean
  setIsPublic: (b: boolean) => void
  toggleTag: (t: string) => void
  addTag: (t: string) => void
}) {
  const [tagInput, setTagInput] = useState("")

  return (
    <div className="space-y-6">
      <div className="rounded-lg bg-neutral-900/60 border border-neutral-800 px-3 py-2.5 flex items-center gap-2">
        <ImageIcon className="w-4 h-4 text-emerald-400 shrink-0" />
        <p className="text-xs text-neutral-400 leading-snug">
          Editing <span className="text-neutral-100 font-medium">{active.name}</span>. Tags and category apply to this
          screen only.
        </p>
      </div>

      <Field label="Screen name">
        <input
          value={active.name}
          onChange={(e) => updateActive({ name: e.target.value })}
          className="w-full bg-neutral-900 border border-neutral-800 rounded-md px-3 py-2 text-sm text-neutral-100 focus:outline-none focus:ring-1 focus:ring-emerald-400"
        />
      </Field>

      <Field label="Platform">
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: "ios" as const, label: "iOS", icon: Smartphone },
            { id: "android" as const, label: "Android", icon: Smartphone },
            { id: "web" as const, label: "Web App", icon: AppWindow },
            { id: "website" as const, label: "Website", icon: Globe },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setPlatform(p.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm border transition-colors ${
                platform === p.id
                  ? "border-emerald-400/60 bg-emerald-400/10 text-neutral-100"
                  : "border-neutral-800 text-neutral-300 hover:border-neutral-700 hover:bg-neutral-900"
              }`}
            >
              <p.icon className="w-4 h-4" />
              {p.label}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Category for this screen">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_OPTIONS.map((c) => {
            const isActive = active.category === c
            return (
              <button
                key={c}
                onClick={() => updateActive({ category: c })}
                className={`text-xs px-2.5 py-1.5 rounded-full border transition-colors ${
                  isActive
                    ? "bg-neutral-100 text-neutral-900 border-neutral-100"
                    : "border-neutral-800 text-neutral-300 hover:border-neutral-700 hover:bg-neutral-900"
                }`}
              >
                {c}
              </button>
            )
          })}
        </div>
      </Field>

      <Field label="Tags" helper="Press Enter to add">
        <div className="flex flex-wrap gap-1.5 mb-2">
          {active.tags.map((t) => (
            <span
              key={t}
              className="text-xs px-2.5 py-1.5 rounded-full bg-emerald-400/15 border border-emerald-400/40 text-emerald-300 inline-flex items-center gap-1"
            >
              {t}
              <button
                onClick={() => toggleTag(t)}
                aria-label={`Remove ${t}`}
                className="hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <input
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && tagInput.trim()) {
              e.preventDefault()
              addTag(tagInput)
              setTagInput("")
            }
          }}
          placeholder="Type a tag and press Enter"
          className="w-full bg-neutral-900 border border-neutral-800 rounded-md px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-400 mb-2"
        />
        <div className="flex flex-wrap gap-1.5">
          {TAG_SUGGESTIONS.filter((t) => !active.tags.includes(t)).map((t) => (
            <button
              key={t}
              onClick={() => toggleTag(t)}
              className="text-xs px-2.5 py-1 rounded-full border border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700"
            >
              + {t}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Source URL" helper="Optional">
        <input
          placeholder="https://example.com"
          className="w-full bg-neutral-900 border border-neutral-800 rounded-md px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-400"
        />
      </Field>

      <label className="flex items-start gap-3 cursor-pointer p-3 rounded-lg border border-neutral-800 hover:bg-neutral-900/40">
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
          className="mt-0.5 accent-emerald-400 w-4 h-4"
        />
        <div>
          <p className="text-sm text-neutral-100 font-medium">List publicly in gallery</p>
          <p className="text-xs text-neutral-500 mt-0.5 leading-snug">
            Others can discover this {active.category.toLowerCase()} screen in the shared inspiration gallery.
          </p>
        </div>
      </label>
    </div>
  )
}

function AnnotatePanel({
  active,
  stroke,
  setStroke,
  selectedId,
  setSelectedId,
  onRename,
  onRecolor,
  onDelete,
}: {
  active: Screen
  stroke: string
  setStroke: (s: string) => void
  selectedId: string | null
  setSelectedId: (id: string | null) => void
  onRename: (id: string, label: string) => void
  onRecolor: (id: string, color: string) => void
  onDelete: (id: string) => void
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState("")

  const startEdit = (id: string, current: string) => {
    setEditingId(id)
    setDraft(current)
  }
  const commitEdit = () => {
    if (editingId && draft.trim()) onRename(editingId, draft.trim())
    setEditingId(null)
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg bg-neutral-900/60 border border-neutral-800 px-3 py-2.5">
        <p className="text-xs text-neutral-400 leading-snug">
          Use the floating toolbar on the canvas to draw on{" "}
          <span className="text-neutral-100 font-medium">{active.name}</span>. Click a box with the{" "}
          <span className="text-neutral-100">select</span> tool to edit it.
        </p>
      </div>

      <Field label="Default stroke color" helper="New shapes">
        <div className="flex items-center gap-2">
          {STROKE_COLORS.map((c) => (
            <button
              key={c.name}
              onClick={() => setStroke(c.name)}
              style={{ backgroundColor: c.hex }}
              className={`w-7 h-7 rounded-full border transition-transform ${
                stroke === c.name
                  ? "ring-2 ring-offset-2 ring-offset-neutral-950 ring-neutral-200 scale-110"
                  : "border-neutral-700"
              }`}
              aria-label={c.name}
            />
          ))}
        </div>
      </Field>

      <Field label={`Marked elements · ${active.annotations.length}`}>
        {active.annotations.length === 0 ? (
          <div className="rounded-lg border border-dashed border-neutral-800 px-3 py-6 text-center">
            <Square className="w-5 h-5 text-neutral-600 mx-auto mb-2" />
            <p className="text-xs text-neutral-500 leading-relaxed">
              No elements marked yet. Draw a rectangle on the canvas to identify a UI element.
            </p>
          </div>
        ) : (
          <ul className="space-y-1.5">
            {active.annotations.map((a, i) => {
              const hex = STROKE_COLORS.find((c) => c.name === a.color)?.hex
              const isSelected = a.id === selectedId
              return (
                <li
                  key={a.id}
                  onMouseEnter={() => setSelectedId(a.id)}
                  className={`group px-3 py-2 rounded-md border transition-colors ${
                    isSelected
                      ? "bg-neutral-900 border-neutral-700"
                      : "bg-neutral-900/60 border-neutral-800 hover:border-neutral-700"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: hex }} />
                    {editingId === a.id ? (
                      <input
                        autoFocus
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onBlur={commitEdit}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitEdit()
                          if (e.key === "Escape") setEditingId(null)
                        }}
                        className="flex-1 bg-neutral-950 border border-neutral-700 rounded px-1.5 py-0.5 text-sm text-neutral-100 focus:outline-none"
                      />
                    ) : (
                      <span className="text-sm text-neutral-200 flex-1 truncate">{a.label}</span>
                    )}
                    <span className="text-[10px] text-neutral-500">#{i + 1}</span>
                    <button
                      onClick={() => startEdit(a.id, a.label)}
                      className="p-1 rounded text-neutral-500 hover:text-neutral-100 hover:bg-neutral-800 opacity-0 group-hover:opacity-100"
                      aria-label="Rename"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => onDelete(a.id)}
                      className="p-1 rounded text-neutral-500 hover:text-red-400 hover:bg-neutral-800 opacity-0 group-hover:opacity-100"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  {isSelected && (
                    <div className="flex items-center gap-1 mt-2 pl-4">
                      {STROKE_COLORS.map((c) => (
                        <button
                          key={c.name}
                          onClick={() => onRecolor(a.id, c.name)}
                          style={{ backgroundColor: c.hex }}
                          className={`w-4 h-4 rounded-full border ${
                            a.color === c.name ? "ring-1 ring-offset-1 ring-offset-neutral-900 ring-neutral-200" : "border-neutral-700"
                          }`}
                          aria-label={`Color ${c.name}`}
                        />
                      ))}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </Field>
    </div>
  )
}

function Field({
  label,
  helper,
  children,
}: {
  label: string
  helper?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">{label}</p>
        {helper && <p className="text-[11px] text-neutral-600">{helper}</p>}
      </div>
      {children}
    </div>
  )
}
