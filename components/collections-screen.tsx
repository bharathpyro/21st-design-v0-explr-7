"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronDown,
  Edit3,
  FolderPlus,
  Grid3x3,
  Image as ImageIcon,
  LayoutGrid,
  Link2,
  MoreHorizontal,
  NotebookPen,
  Plus,
  Share2,
  Trash2,
  X,
} from "lucide-react"
import {
  COLLECTION_COLOR_STYLES,
  COLLECTION_COLORS,
  type Collection,
  type CollectionColor,
  useCollections,
} from "@/hooks/use-collections"
import {
  getItemById,
  getItemSubtitle,
  getItemThumb,
  getItemTitle,
  type InspirationItem,
} from "@/lib/inspiration-data"

/* ================================================================== */
/* COLLECTIONS LIST VIEW                                               */
/* ================================================================== */

export function CollectionsScreen({
  onOpen,
  onBackToGallery,
}: {
  onOpen: (id: string) => void
  onBackToGallery: () => void
}) {
  const { collections, createCollection, totalSavedCount } = useCollections()
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState("")
  const [newColor, setNewColor] = useState<CollectionColor>("slate")

  const empty = collections.length === 0

  const handleCreate = () => {
    const trimmed = newName.trim()
    if (!trimmed) return
    const id = createCollection(trimmed, { color: newColor })
    setNewName("")
    setNewColor("slate")
    setCreating(false)
    onOpen(id)
  }

  return (
    <div className="max-w-[1320px] mx-auto px-6 py-10">
      {/* Breadcrumb + header */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
        <button
          onClick={onBackToGallery}
          className="hover:text-foreground transition-colors"
        >
          Gallery
        </button>
        <span>/</span>
        <span className="text-foreground font-medium">Collections</span>
      </div>

      <div className="flex items-end justify-between flex-wrap gap-6 mb-10">
        <div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground">
            Your collections
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            {empty
              ? "Start saving shots, flows and pages to build your first board."
              : `${collections.length} ${collections.length === 1 ? "collection" : "collections"} · ${totalSavedCount} ${totalSavedCount === 1 ? "item" : "items"} saved`}
          </p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <FolderPlus className="w-4 h-4" />
          New collection
        </button>
      </div>

      {/* Create inline form */}
      {creating && (
        <div className="mb-8 rounded-2xl bg-card border border-border p-5 flex flex-col gap-4 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">
              Create a collection
            </p>
            <button
              onClick={() => {
                setCreating(false)
                setNewName("")
              }}
              aria-label="Cancel"
              className="w-7 h-7 grid place-items-center rounded-full hover:bg-muted text-muted-foreground"
            >
              <X className="w-4 h-4" />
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
            placeholder="Collection name"
            className="h-11 px-4 rounded-lg bg-muted border border-border text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-brand/40"
          />
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              Color
            </span>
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
                    className={`w-7 h-7 rounded-full ${style.bg} transition-all ${
                      selected
                        ? "ring-2 ring-offset-2 ring-offset-card ring-foreground scale-110"
                        : "hover:scale-105"
                    }`}
                  />
                )
              })}
            </div>
          </div>
          <div className="flex items-center gap-2 justify-end">
            <button
              onClick={() => {
                setCreating(false)
                setNewName("")
              }}
              className="h-9 px-4 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={!newName.trim()}
              className="h-9 px-4 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Create
            </button>
          </div>
        </div>
      )}

      {/* Grid */}
      {empty ? (
        <EmptyCollections onCreate={() => setCreating(true)} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((c) => (
            <CollectionCover
              key={c.id}
              collection={c}
              onOpen={() => onOpen(c.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function EmptyCollections({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="rounded-2xl bg-card border border-dashed border-border py-20 px-6 text-center">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-muted grid place-items-center mb-5">
        <LayoutGrid className="w-6 h-6 text-muted-foreground" />
      </div>
      <h2 className="text-lg font-semibold text-foreground">No collections yet</h2>
      <p className="text-sm text-muted-foreground mt-1.5 max-w-md mx-auto">
        Save any shot, flow or marketing page to get started. Collections are
        perfect for organizing inspiration by project, theme or client.
      </p>
      <button
        onClick={onCreate}
        className="mt-6 inline-flex items-center gap-2 h-10 px-4 rounded-full bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity"
      >
        <FolderPlus className="w-4 h-4" />
        Create your first collection
      </button>
    </div>
  )
}

function CollectionCover({
  collection,
  onOpen,
}: {
  collection: Collection
  onOpen: () => void
}) {
  const style = COLLECTION_COLOR_STYLES[collection.color]
  const thumbs = useMemo(() => {
    return collection.items
      .slice(0, 4)
      .map((ref) => {
        const item = getItemById(ref.id, ref.type)
        return item ? getItemThumb(item) : null
      })
      .filter(Boolean) as string[]
  }, [collection.items])

  return (
    <button
      onClick={onOpen}
      className="group text-left rounded-2xl bg-card border border-border hover:border-foreground/20 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-foreground/5"
    >
      {/* Mosaic cover */}
      <div
        className={`relative aspect-[16/10] ${style.soft} ${style.ring} ring-1`}
      >
        {thumbs.length === 0 ? (
          <div className="absolute inset-0 grid place-items-center">
            <div className="w-12 h-12 rounded-full bg-background/60 backdrop-blur grid place-items-center">
              <Bookmark className="w-5 h-5 text-muted-foreground" />
            </div>
          </div>
        ) : thumbs.length === 1 ? (
          <img
            src={thumbs[0] || "/placeholder.svg"}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div
            className={`absolute inset-0 grid gap-0.5 p-0.5 ${
              thumbs.length === 2
                ? "grid-cols-2"
                : thumbs.length === 3
                  ? "grid-cols-2 grid-rows-2"
                  : "grid-cols-2 grid-rows-2"
            }`}
          >
            {thumbs.map((t, i) => (
              <div
                key={i}
                className={`bg-muted overflow-hidden ${
                  thumbs.length === 3 && i === 0 ? "row-span-2" : ""
                }`}
              >
                <img
                  src={t || "/placeholder.svg"}
                  alt=""
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
              </div>
            ))}
          </div>
        )}

        {/* Color accent */}
        <span
          className={`absolute top-3 left-3 w-2.5 h-2.5 rounded-full ${style.dot} ring-2 ring-background`}
        />
      </div>

      {/* Meta */}
      <div className="p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-foreground truncate">
            {collection.name}
          </h3>
          <span className="text-[11px] text-muted-foreground tabular-nums shrink-0">
            {collection.items.length}{" "}
            {collection.items.length === 1 ? "item" : "items"}
          </span>
        </div>
        {collection.description && (
          <p className="text-xs text-muted-foreground mt-0.5 truncate">
            {collection.description}
          </p>
        )}
      </div>
    </button>
  )
}

/* ================================================================== */
/* COLLECTION DETAIL VIEW                                              */
/* ================================================================== */

export function CollectionDetailScreen({
  collectionId,
  onBack,
  onOpenShot,
  onOpenFlow,
  onOpenMarketing,
}: {
  collectionId: string
  onBack: () => void
  onOpenShot: (id: string) => void
  onOpenFlow: (id: string) => void
  onOpenMarketing: (id: string) => void
}) {
  const {
    collections,
    updateCollection,
    deleteCollection,
    removeItem,
    setItemNote,
  } = useCollections()
  const collection = collections.find((c) => c.id === collectionId)

  const [editingMeta, setEditingMeta] = useState(false)
  const [draftName, setDraftName] = useState(collection?.name ?? "")
  const [draftDesc, setDraftDesc] = useState(collection?.description ?? "")
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [view, setView] = useState<"grid" | "notes">("grid")

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 1800)
    return () => window.clearTimeout(t)
  }, [toast])

  if (!collection) {
    return (
      <div className="max-w-[1320px] mx-auto px-6 py-20 text-center">
        <p className="text-muted-foreground">Collection not found.</p>
        <button
          onClick={onBack}
          className="mt-4 text-sm text-foreground hover:opacity-80"
        >
          Back to collections
        </button>
      </div>
    )
  }

  const style = COLLECTION_COLOR_STYLES[collection.color]

  const handleSaveMeta = () => {
    updateCollection(collection.id, {
      name: draftName.trim() || collection.name,
      description: draftDesc.trim() || undefined,
    })
    setEditingMeta(false)
  }

  const handleShare = () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/c/${collection.id}`
        : `/c/${collection.id}`
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {})
    }
    setToast("Link copied")
  }

  const handleDelete = () => {
    deleteCollection(collection.id)
    onBack()
  }

  const items = collection.items
    .map((ref) => ({ ref, item: getItemById(ref.id, ref.type) }))
    .filter((x): x is { ref: typeof x.ref; item: InspirationItem } => !!x.item)

  const handleOpenItem = (item: InspirationItem) => {
    if (item.type === "shot") onOpenShot(item.data.id)
    else if (item.type === "flow") onOpenFlow(item.data.id)
    else onOpenMarketing(item.data.id)
  }

  return (
    <div className="max-w-[1320px] mx-auto px-6 py-8">
      {/* Breadcrumb */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        All collections
      </button>

      {/* Header */}
      <div className="rounded-2xl border border-border overflow-hidden mb-10">
        <div className={`h-2 ${style.bg}`} />
        <div className="p-6 md:p-8 bg-card">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div className="flex-1 min-w-0">
              {editingMeta ? (
                <div className="flex flex-col gap-3 max-w-xl">
                  <input
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="Collection name"
                    className="h-11 px-3 rounded-lg bg-muted border border-border text-xl font-semibold text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-brand/40"
                  />
                  <textarea
                    value={draftDesc}
                    onChange={(e) => setDraftDesc(e.target.value)}
                    rows={2}
                    placeholder="Describe what goes in here"
                    className="px-3 py-2 rounded-lg bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-brand/40 resize-none"
                  />
                  <ColorPicker
                    value={collection.color}
                    onChange={(c) =>
                      updateCollection(collection.id, { color: c })
                    }
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleSaveMeta}
                      className="h-9 px-4 rounded-md bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setDraftName(collection.name)
                        setDraftDesc(collection.description ?? "")
                        setEditingMeta(false)
                      }}
                      className="h-9 px-3 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-3 h-3 rounded-full ${style.dot}`}
                      aria-hidden
                    />
                    <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground truncate">
                      {collection.name}
                    </h1>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
                    {collection.description ||
                      "No description yet. Add one to help teammates understand the purpose of this board."}
                  </p>
                  <p className="text-xs text-muted-foreground mt-4 inline-flex items-center gap-3">
                    <span>
                      {collection.items.length}{" "}
                      {collection.items.length === 1 ? "item" : "items"}
                    </span>
                    <span>·</span>
                    <span>
                      Updated{" "}
                      {new Date(collection.updatedAt).toLocaleDateString()}
                    </span>
                  </p>
                </>
              )}
            </div>

            {!editingMeta && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setEditingMeta(true)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Share
                </button>
                <CollectionOverflow
                  onDelete={() => setConfirmDelete(true)}
                  onCopyLink={handleShare}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* View toggle */}
      {items.length > 0 && (
        <div className="flex items-center justify-between mb-6">
          <div className="inline-flex items-center bg-muted border border-border rounded-full p-0.5">
            <button
              onClick={() => setView("grid")}
              className={`inline-flex items-center gap-1.5 px-3 h-7 text-xs rounded-full transition-colors ${
                view === "grid"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Grid3x3 className="w-3.5 h-3.5" />
              Grid
            </button>
            <button
              onClick={() => setView("notes")}
              className={`inline-flex items-center gap-1.5 px-3 h-7 text-xs rounded-full transition-colors ${
                view === "notes"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <NotebookPen className="w-3.5 h-3.5" />
              Notes
            </button>
          </div>
        </div>
      )}

      {/* Items */}
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-16 text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-muted grid place-items-center mb-4">
            <ImageIcon className="w-5 h-5 text-muted-foreground" />
          </div>
          <p className="text-sm text-foreground font-medium">
            No items saved yet
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Save any shot, flow or marketing page to see it here.
          </p>
          <button
            onClick={onBack}
            className="mt-4 text-sm text-foreground hover:opacity-80"
          >
            Browse gallery →
          </button>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(({ ref, item }) => (
            <CollectionItemCard
              key={`${ref.type}-${ref.id}`}
              item={item}
              onOpen={() => handleOpenItem(item)}
              onRemove={() => {
                removeItem(collection.id, ref.id, ref.type)
                setToast("Removed from collection")
              }}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map(({ ref, item }) => (
            <NoteRow
              key={`${ref.type}-${ref.id}`}
              item={item}
              note={ref.note ?? ""}
              onNoteChange={(n) =>
                setItemNote(collection.id, ref.id, ref.type, n)
              }
              onOpen={() => handleOpenItem(item)}
              onRemove={() => {
                removeItem(collection.id, ref.id, ref.type)
                setToast("Removed from collection")
              }}
            />
          ))}
        </div>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 grid place-items-center p-4 bg-foreground/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-popover border border-border shadow-2xl p-6">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-500 grid place-items-center mb-4">
              <Trash2 className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-foreground">
              Delete this collection?
            </h2>
            <p className="text-sm text-muted-foreground mt-1.5">
              &quot;{collection.name}&quot; will be removed permanently. Items
              inside won&apos;t be deleted from the gallery.
            </p>
            <div className="flex items-center justify-end gap-2 mt-6">
              <button
                onClick={() => setConfirmDelete(false)}
                className="h-9 px-4 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="h-9 px-4 rounded-md bg-rose-500 text-white text-sm font-medium hover:bg-rose-600 transition-colors"
              >
                Delete collection
              </button>
            </div>
          </div>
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

function ColorPicker({
  value,
  onChange,
}: {
  value: CollectionColor
  onChange: (c: CollectionColor) => void
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs uppercase tracking-wider text-muted-foreground">
        Color
      </span>
      <div className="flex items-center gap-1.5">
        {COLLECTION_COLORS.map((c) => {
          const style = COLLECTION_COLOR_STYLES[c]
          const selected = value === c
          return (
            <button
              key={c}
              onClick={() => onChange(c)}
              aria-label={`Color ${c}`}
              className={`w-6 h-6 rounded-full ${style.bg} transition-all grid place-items-center ${
                selected ? "ring-2 ring-offset-2 ring-offset-card ring-foreground" : ""
              }`}
            >
              {selected && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function CollectionOverflow({
  onDelete,
  onCopyLink,
}: {
  onDelete: () => void
  onCopyLink: () => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [open])
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="More actions"
        aria-haspopup="menu"
        aria-expanded={open}
        className="w-9 h-9 grid place-items-center rounded-md border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 mt-2 w-48 rounded-xl bg-popover border border-border shadow-2xl shadow-foreground/10 overflow-hidden z-50 animate-in fade-in slide-in-from-top-1 duration-150"
        >
          <button
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onCopyLink()
            }}
            className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-foreground hover:bg-muted transition-colors"
          >
            <Link2 className="w-4 h-4" />
            Copy link
          </button>
          <div className="h-px bg-border" />
          <button
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onDelete()
            }}
            className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-rose-500 hover:bg-rose-500/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete collection
          </button>
        </div>
      )}
    </div>
  )
}

function CollectionItemCard({
  item,
  onOpen,
  onRemove,
}: {
  item: InspirationItem
  onOpen: () => void
  onRemove: () => void
}) {
  const thumb = getItemThumb(item)
  const title = getItemTitle(item)
  const subtitle = getItemSubtitle(item)
  const isIOS = item.type === "shot" && item.data.platform === "ios"

  return (
    <article className="group relative rounded-2xl bg-card border border-border hover:border-foreground/20 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-foreground/5">
      <button
        onClick={onOpen}
        className={`block relative overflow-hidden w-full text-left ${
          isIOS ? "aspect-[3/4] bg-muted flex items-center justify-center p-6" : "aspect-[4/3] bg-muted"
        }`}
      >
        {isIOS ? (
          <div className="relative h-full aspect-[9/19.5] rounded-[2rem] bg-neutral-900 p-1.5 shadow-lg">
            <div className="relative h-full rounded-[1.7rem] overflow-hidden bg-background">
              <img
                src={thumb || "/placeholder.svg"}
                alt={title}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
            </div>
          </div>
        ) : (
          <img
            src={thumb || "/placeholder.svg"}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          />
        )}

        <span className="absolute top-3 left-3 text-[10px] uppercase tracking-wider bg-background/85 backdrop-blur border border-border text-foreground rounded-full px-2 py-1">
          {item.type === "shot" ? "Shot" : item.type === "flow" ? "Flow" : "Page"}
        </span>
      </button>

      {/* Remove */}
      <button
        onClick={onRemove}
        aria-label="Remove from collection"
        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 grid place-items-center rounded-full backdrop-blur bg-background/85 border border-border text-foreground hover:bg-background"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      <div className="p-4">
        <h3 className="text-sm font-semibold text-foreground truncate">
          {title}
        </h3>
        <p className="text-xs text-muted-foreground truncate mt-0.5">
          {subtitle}
        </p>
      </div>
    </article>
  )
}

function NoteRow({
  item,
  note,
  onNoteChange,
  onOpen,
  onRemove,
}: {
  item: InspirationItem
  note: string
  onNoteChange: (v: string) => void
  onOpen: () => void
  onRemove: () => void
}) {
  const [draft, setDraft] = useState(note)
  const [expanded, setExpanded] = useState(note.length > 0)
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    setDraft(note)
  }, [note])

  const save = () => {
    if (draft !== note) onNoteChange(draft)
    setDirty(false)
  }

  return (
    <article className="flex gap-4 rounded-2xl bg-card border border-border p-4 hover:border-foreground/20 transition-colors">
      <button
        onClick={onOpen}
        className="w-32 md:w-40 aspect-[4/3] shrink-0 rounded-lg bg-muted overflow-hidden"
      >
        <img
          src={getItemThumb(item) || "/placeholder.svg"}
          alt={getItemTitle(item)}
          className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
        />
      </button>
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <button onClick={onOpen} className="text-left min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {item.type === "shot" ? "Shot" : item.type === "flow" ? "Flow" : "Marketing"}
            </span>
            <h3 className="text-sm font-semibold text-foreground truncate hover:underline">
              {getItemTitle(item)}
            </h3>
            <p className="text-xs text-muted-foreground truncate">
              {getItemSubtitle(item)}
            </p>
          </button>
          <button
            onClick={onRemove}
            aria-label="Remove"
            className="w-7 h-7 grid place-items-center rounded-full hover:bg-muted text-muted-foreground shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {expanded ? (
          <div className="mt-3 flex flex-col gap-2">
            <textarea
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value)
                setDirty(true)
              }}
              onBlur={save}
              rows={2}
              placeholder="Add a note for your team"
              className="w-full px-3 py-2 rounded-md bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-brand/40 resize-none"
            />
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{dirty ? "Unsaved" : note ? "Saved" : "Empty"}</span>
              {note && (
                <button
                  onClick={() => {
                    setDraft("")
                    onNoteChange("")
                    setExpanded(false)
                  }}
                  className="hover:text-foreground"
                >
                  Clear note
                </button>
              )}
            </div>
          </div>
        ) : (
          <button
            onClick={() => setExpanded(true)}
            className="mt-3 self-start inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <NotebookPen className="w-3.5 h-3.5" />
            Add note
          </button>
        )}
      </div>
    </article>
  )
}

/* Dropdown chevron icon re-exported for consumers. */
export { ChevronDown }
