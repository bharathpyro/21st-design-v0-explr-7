"use client"

import { useState } from "react"
import { X, Plus, Upload, Square, ArrowRight, Type } from "lucide-react"

/**
 * Faithful replica of the original "Upload Design Inspiration" modal.
 * Intentionally keeps the dense layout and long list of dropdowns.
 */
export function UploadModalOriginal() {
  const [viewMode, setViewMode] = useState<"screen" | "flow">("screen")
  const [screenType, setScreenType] = useState("website")
  const [listPublicly, setListPublicly] = useState(true)
  const [showBoundaries, setShowBoundaries] = useState(true)
  const [strokeColor, setStrokeColor] = useState("red")
  const [annotationTool, setAnnotationTool] = useState<"rect" | "arrow" | "text">("rect")

  const strokeColors = [
    { name: "red", hex: "#ef4444" },
    { name: "blue", hex: "#2563eb" },
    { name: "green", hex: "#16a34a" },
    { name: "black", hex: "#111111" },
    { name: "white", hex: "#ffffff" },
  ]

  return (
    <div className="w-full max-w-[1400px] mx-auto bg-[#0a0a0a] border border-neutral-800 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-900">
        <h2 className="text-xl font-semibold text-neutral-100">Upload Design Inspiration</h2>
        <button
          className="p-1 text-neutral-400 hover:text-neutral-100 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-[280px_1fr_280px] min-h-[640px]">
        {/* Left sidebar */}
        <aside className="border-r border-neutral-900 p-5 overflow-y-auto max-h-[640px]">
          <FieldLabel>View Mode</FieldLabel>
          <div className="grid grid-cols-2 bg-neutral-900 rounded-md p-1 mb-6">
            <button
              onClick={() => setViewMode("screen")}
              className={`py-2 text-sm rounded ${
                viewMode === "screen" ? "bg-neutral-700 text-neutral-100" : "text-neutral-400"
              }`}
            >
              Screen
            </button>
            <button
              onClick={() => setViewMode("flow")}
              className={`py-2 text-sm rounded ${
                viewMode === "flow" ? "bg-neutral-700 text-neutral-100" : "text-neutral-400"
              }`}
            >
              Flow
            </button>
          </div>

          <FieldLabel>Screen Type</FieldLabel>
          <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-6">
            {[
              { id: "ios", label: "iOS" },
              { id: "web", label: "Web App" },
              { id: "website", label: "Website" },
              { id: "android", label: "Android" },
            ].map((opt) => (
              <label key={opt.id} className="flex items-center gap-2 cursor-pointer text-sm text-neutral-200">
                <input
                  type="radio"
                  name="screenType"
                  checked={screenType === opt.id}
                  onChange={() => setScreenType(opt.id)}
                  className="accent-neutral-100"
                />
                {opt.label}
              </label>
            ))}
          </div>

          <FieldLabel>URL &amp; Icon</FieldLabel>
          <div className="flex gap-2 mb-5">
            <input
              defaultValue="https://example.com"
              className="flex-1 min-w-0 bg-neutral-900 border border-neutral-800 rounded-md px-3 py-2 text-sm text-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-600"
            />
            <button className="w-9 h-9 flex-shrink-0 grid place-items-center border border-neutral-800 rounded-md text-neutral-400 hover:text-neutral-100">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <FieldLabel>Name</FieldLabel>
          <input
            placeholder="Design name"
            className="w-full bg-neutral-900 border border-neutral-800 rounded-md px-3 py-2 text-sm text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-600 mb-5"
          />

          <label className="flex items-center gap-2 cursor-pointer mb-6 text-sm text-neutral-200">
            <input
              type="checkbox"
              checked={listPublicly}
              onChange={(e) => setListPublicly(e.target.checked)}
              className="accent-blue-400 w-4 h-4"
            />
            List publicly in gallery
          </label>

          <FieldLabel>Industry</FieldLabel>
          <Select value="Education" className="mb-5" />

          <FieldLabel>Target Region</FieldLabel>
          <Select value="Global" className="mb-5" />

          <FieldLabel>Screen Category</FieldLabel>
          <Select value="Notification" className="mb-5" />

          <FieldLabel>Component Type</FieldLabel>
          <Select value="Select Component Type" muted className="mb-5" />

          <FieldLabel>Product Functionality / Use Case</FieldLabel>
          <Select value="Select Use Case" muted />
        </aside>

        {/* Center canvas */}
        <section className="p-5">
          <div className="h-full min-h-[600px] border-2 border-dashed border-neutral-800 rounded-lg grid place-items-center">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-14 h-14 rounded-full bg-neutral-900 grid place-items-center">
                <Upload className="w-5 h-5 text-neutral-300" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-neutral-100">Upload Your Design</h3>
                <p className="text-sm text-neutral-400 mt-1">
                  Drag and drop your images or videos here, or click to browse
                </p>
                <p className="text-xs text-neutral-500 mt-2">Videos must be under 25MB</p>
              </div>
              <button className="mt-2 bg-neutral-100 text-neutral-900 text-sm font-medium px-5 py-2 rounded-md hover:bg-white">
                Browse Files
              </button>
            </div>
          </div>
        </section>

        {/* Right sidebar */}
        <aside className="border-l border-neutral-900 p-5">
          <h3 className="text-lg font-semibold text-neutral-100 mb-4">Element Details</h3>

          <label className="flex items-center gap-2 cursor-pointer mb-6 text-sm text-neutral-200">
            <input
              type="checkbox"
              checked={showBoundaries}
              onChange={(e) => setShowBoundaries(e.target.checked)}
              className="accent-blue-400 w-4 h-4"
            />
            Show Element Boundaries
          </label>

          <p className="text-sm font-medium text-neutral-200 mb-2">Stroke Color</p>
          <div className="flex items-center gap-2 mb-6">
            {strokeColors.map((c) => (
              <button
                key={c.name}
                onClick={() => setStrokeColor(c.name)}
                style={{ backgroundColor: c.hex }}
                className={`w-6 h-6 rounded-full border ${
                  strokeColor === c.name ? "ring-2 ring-offset-2 ring-offset-[#0a0a0a] ring-neutral-200" : "border-neutral-700"
                }`}
                aria-label={c.name}
              />
            ))}
          </div>

          <p className="text-sm font-medium text-neutral-200 mb-2">Annotation Tool</p>
          <div className="flex items-center gap-2 mb-6">
            {[
              { id: "rect", icon: Square },
              { id: "arrow", icon: ArrowRight },
              { id: "text", icon: Type },
            ].map(({ id, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setAnnotationTool(id as typeof annotationTool)}
                className={`w-10 h-10 grid place-items-center rounded-md border ${
                  annotationTool === id
                    ? "bg-neutral-800 border-neutral-700 text-neutral-100"
                    : "border-neutral-800 text-neutral-400"
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>

          <p className="text-sm font-medium text-neutral-200 mb-2">Marked Elements</p>
          <p className="text-sm text-neutral-500 leading-relaxed">
            No elements marked yet. Draw rectangles on the image to mark elements.
          </p>
        </aside>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-neutral-900">
        <button className="text-sm text-neutral-200 px-4 py-2 hover:text-white">Cancel</button>
        <button className="text-sm text-neutral-500 bg-neutral-800 px-4 py-2 rounded-md cursor-not-allowed">
          Save Analysis
        </button>
      </div>
    </div>
  )
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase mb-2">
      {children}
    </p>
  )
}

function Select({
  value,
  muted,
  className = "",
}: {
  value: string
  muted?: boolean
  className?: string
}) {
  return (
    <button
      className={`w-full flex items-center justify-between bg-neutral-900 border border-neutral-800 rounded-md px-3 py-2 text-sm text-left ${
        muted ? "text-neutral-500" : "text-neutral-200"
      } ${className}`}
    >
      <span>{value}</span>
      <svg className="w-4 h-4 text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>
  )
}
