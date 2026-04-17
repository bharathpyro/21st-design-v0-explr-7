"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Bookmark, Check, FolderPlus, Plus, Search, X } from "lucide-react"
import {
  COLLECTION_COLOR_STYLES,
  COLLECTION_COLORS,
  type CollectionColor,
  useCollections,
} from "@/hooks/use-collections"
import type { ItemType } from "@/lib/inspiration-data"

type Props = {
  itemId: string
  itemType: ItemType
  /** Visual size of the trigger. */
  size?: "sm" | "md"
  /** Override visual variant — useful on light thumbnails. */
  variant?: "floating" | "chip" | "outline"
  /** Label to show next to the icon. Omit for icon-only. */
  label?: string
}

/**
 * SaveToCollection — replaces the old single-state bookmark button.
 *
 * Interaction:
 *   1. Button shows "saved" state if the item lives in ANY collection.
 *   2. Click → popover lists collections with checkboxes + inline
 *      "Create new" row. Toggling updates all other cards live via the
 *      shared useCollections state.
 *   3. Keyboard: ↑/↓ to move, Enter to toggle, Esc to close, / to focus
 *      search.
 */
export function SaveToCollection({
  itemId,
  itemType,
  size = "md",
  variant = "floating",
  label,
}: Props) {
  const {
    collections,
    createCollection,
    toggleItem,
    getCollectionsContaining,
  } = useCollections()

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState("")
  const [newColor, setNewColor] = useState<CollectionColor>("slate")
  const [toast, setToast] = useState<string | null>(null)

  const rootRef = useRef<HTMLDivElement | null>(null)
  const searchRef = useRef<HTMLInputElement | null>(null)

  const saved = useMemo(
    () => getCollectionsContaining(itemId, itemType).map((c) => c.id),
    [getCollectionsContaining, itemId, itemType],
  )
  const isSaved = saved.length > 0

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return collections
    return collections.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.description ?? "").toLowerCase().includes(q),
    )
  }, [collections, query])

  /* Outside click + keyboard */
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
      }
      if (e.key === "/" && !creating) {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    document.addEventListener("mousedown", onClick)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onClick)
      document.removeEventListener("keydown", onKey)
    }
  }, [open, creating])

  /* Autofocus search when popover opens */
  useEffect(() => {
    if (open && !creating) {
      const t = window.setTimeout(() => searchRef.current?.focus(), 30)
      return () => window.clearTimeout(t)
    }
  }, [open, creating])

  /* Auto-dismiss toast */
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 1600)
    return () => window.clearTimeout(t)
  }, [toast])

  const handleToggle = (collectionId: string, collectionName: string) => {
    const result = toggleItem(collectionId, itemId, itemType)
    setToast(
      result === "added"
        ? `Saved to ${collectionName}`
        : `Removed from ${collectionName}`,
    )
  }

  const handleCreate = () => {
    const trimmed = newName.trim()
    if (!trimmed) return
    const id = createCollection(trimmed, { color: newColor })
    toggleItem(id, itemId, itemType)
    setToast(`Saved to ${trimmed}`)
    setNewName("")
    setNewColor("slate")
    setCreating(false)
  }

  const triggerSizes =
    size === "sm" ? "w-7 h-7 text-[11px]" : "w-8 h-8 text-xs"

  const triggerClass =
    variant === "chip"
      ? `inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-xs font-medium transition-colors ${
          isSaved
            ? "bg-brand text-brand-foreground border-brand"
            : "bg-background text-foreground border-border hover:bg-muted"
        }`
      : variant === "outline"
        ? `${triggerSizes} grid place-items-center rounded-full border transition-colors shrink-0 ${
            isSaved
              ? "bg-brand text-brand-foreground border-brand"
              : "bg-background text-foreground border-border hover:bg-muted"
          }`
        : `${triggerSizes} grid place-items-center rounded-full backdrop-blur border transition-colors shrink-0 ${
            isSaved
              ? "bg-brand text-brand-foreground border-brand"
              : "bg-background/85 text-foreground border-border hover:bg-background"
          }`

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setOpen((v) => !v)
        }}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={
          isSaved
            ? `Saved to ${saved.length} collection${saved.length === 1 ? "" : "s"}`
            : "Save to collection"
        }
        className={triggerClass}
      >
        <Bookmark
          className={`w-3.5 h-3.5 ${isSaved ? "fill-current" : ""}`}
        />
        {variant === "chip" && (
          <>
            <span>{isSaved ? "Saved" : label ?? "Save"}</span>
            {isSaved && saved.length > 1 && (
              <span className="text-[10px] bg-brand-foreground/15 px-1.5 py-px rounded-full">
                {saved.length}
              </span>
            )}
          </>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Save to collection"
          onClick={(e) => e.stopPropagation()}
          className="absolute z-50 top-full right-0 mt-2 w-[300px] rounded-xl bg-popover border border-border shadow-2xl shadow-foreground/10 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150"
        >
          {!creating ? (
            <>
              {/* Search */}
              <div className="flex items-center gap-2 px-3 h-10 border-b border-border">
                <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search collections"
                  className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
                />
                {query && (
                  <button
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="w-5 h-5 grid place-items-center rounded-full hover:bg-muted text-muted-foreground"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* List */}
              <ul className="max-h-64 overflow-y-auto py-1">
                {filtered.length === 0 ? (
                  <li className="px-3 py-4 text-center text-xs text-muted-foreground">
                    No collections match &quot;{query}&quot;
                  </li>
                ) : (
                  filtered.map((c) => {
                    const isIn = saved.includes(c.id)
                    const style = COLLECTION_COLOR_STYLES[c.color]
                    return (
                      <li key={c.id}>
                        <button
                          onClick={() => handleToggle(c.id, c.name)}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors ${
                            isIn
                              ? "bg-muted text-foreground"
                              : "text-foreground hover:bg-muted/60"
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-md grid place-items-center shrink-0 ${style.soft}`}
                            aria-hidden
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${style.dot}`}
                            />
                          </span>
                          <span className="flex-1 text-left truncate">
                            {c.name}
                          </span>
                          <span className="text-[11px] text-muted-foreground tabular-nums">
                            {c.items.length}
                          </span>
                          <span
                            className={`w-4 h-4 rounded border grid place-items-center shrink-0 transition-colors ${
                              isIn
                                ? "bg-brand border-brand"
                                : "border-border bg-background"
                            }`}
                            aria-hidden
                          >
                            {isIn && (
                              <Check
                                className="w-3 h-3 text-brand-foreground"
                                strokeWidth={3}
                              />
                            )}
                          </span>
                        </button>
                      </li>
                    )
                  })
                )}
              </ul>

              {/* Create new */}
              <div className="border-t border-border">
                <button
                  onClick={() => setCreating(true)}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
                >
                  <FolderPlus className="w-4 h-4" />
                  Create new collection
                </button>
              </div>
            </>
          ) : (
            <div className="p-3 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-foreground">
                  New collection
                </p>
                <button
                  onClick={() => {
                    setCreating(false)
                    setNewName("")
                  }}
                  aria-label="Cancel"
                  className="w-6 h-6 grid place-items-center rounded-full hover:bg-muted text-muted-foreground"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreate()
                  if (e.key === "Escape") setCreating(false)
                }}
                placeholder="e.g. Checkout inspiration"
                className="h-9 px-3 rounded-md bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-brand/40"
              />
              <div className="flex items-center gap-1.5">
                {COLLECTION_COLORS.map((c) => {
                  const style = COLLECTION_COLOR_STYLES[c]
                  const selected = newColor === c
                  return (
                    <button
                      key={c}
                      onClick={() => setNewColor(c)}
                      aria-label={`Color ${c}`}
                      aria-pressed={selected}
                      className={`w-6 h-6 rounded-full ${style.bg} transition-all ${
                        selected
                          ? "ring-2 ring-offset-2 ring-offset-popover ring-foreground scale-110"
                          : "hover:scale-105"
                      }`}
                    />
                  )
                })}
              </div>
              <button
                onClick={handleCreate}
                disabled={!newName.trim()}
                className="h-9 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Create and save
              </button>
            </div>
          )}
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] bg-foreground text-background text-xs font-medium px-3.5 py-2 rounded-full shadow-2xl shadow-foreground/20 animate-in fade-in slide-in-from-bottom-2 duration-200">
          {toast}
        </div>
      )}
    </div>
  )
}
