"use client"

import { useCallback, useEffect, useState } from "react"
import type { ItemType } from "@/lib/inspiration-data"

const STORAGE_KEY = "td.collections.v1"

export type CollectionColor =
  | "emerald"
  | "blue"
  | "rose"
  | "amber"
  | "violet"
  | "slate"

export interface CollectionItemRef {
  id: string
  type: ItemType
  addedAt: number
  note?: string
}

export interface Collection {
  id: string
  name: string
  description?: string
  color: CollectionColor
  items: CollectionItemRef[]
  createdAt: number
  updatedAt: number
}

const DEFAULT_COLLECTION: Collection = {
  id: "default",
  name: "Saved",
  description: "Your default save bucket",
  color: "emerald",
  items: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
}

function readFromStorage(): Collection[] | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed as Collection[]
    return null
  } catch {
    return null
  }
}

export function useCollections() {
  /* Start with the seed and hydrate from localStorage on mount to avoid
     SSR / hydration mismatches. */
  const [collections, setCollections] = useState<Collection[]>([
    DEFAULT_COLLECTION,
  ])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const saved = readFromStorage()
    if (saved && saved.length > 0) setCollections(saved)
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(collections))
    } catch {
      /* ignore */
    }
  }, [collections, hydrated])

  const createCollection = useCallback(
    (
      name: string,
      options?: { description?: string; color?: CollectionColor },
    ) => {
      const id = `col-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      setCollections((prev) => [
        {
          id,
          name: name.trim() || "Untitled",
          description: options?.description,
          color: options?.color ?? "slate",
          items: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        ...prev,
      ])
      return id
    },
    [],
  )

  const updateCollection = useCallback(
    (id: string, patch: Partial<Omit<Collection, "id" | "items">>) => {
      setCollections((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, ...patch, updatedAt: Date.now() } : c,
        ),
      )
    },
    [],
  )

  const deleteCollection = useCallback((id: string) => {
    setCollections((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const toggleItem = useCallback(
    (
      collectionId: string,
      itemId: string,
      itemType: ItemType,
    ): "added" | "removed" => {
      let result: "added" | "removed" = "added"
      setCollections((prev) =>
        prev.map((c) => {
          if (c.id !== collectionId) return c
          const exists = c.items.some(
            (i) => i.id === itemId && i.type === itemType,
          )
          if (exists) {
            result = "removed"
            return {
              ...c,
              items: c.items.filter(
                (i) => !(i.id === itemId && i.type === itemType),
              ),
              updatedAt: Date.now(),
            }
          }
          result = "added"
          return {
            ...c,
            items: [
              ...c.items,
              { id: itemId, type: itemType, addedAt: Date.now() },
            ],
            updatedAt: Date.now(),
          }
        }),
      )
      return result
    },
    [],
  )

  const removeItem = useCallback(
    (collectionId: string, itemId: string, itemType: ItemType) => {
      setCollections((prev) =>
        prev.map((c) =>
          c.id === collectionId
            ? {
                ...c,
                items: c.items.filter(
                  (i) => !(i.id === itemId && i.type === itemType),
                ),
                updatedAt: Date.now(),
              }
            : c,
        ),
      )
    },
    [],
  )

  const setItemNote = useCallback(
    (
      collectionId: string,
      itemId: string,
      itemType: ItemType,
      note: string,
    ) => {
      setCollections((prev) =>
        prev.map((c) =>
          c.id === collectionId
            ? {
                ...c,
                items: c.items.map((i) =>
                  i.id === itemId && i.type === itemType ? { ...i, note } : i,
                ),
                updatedAt: Date.now(),
              }
            : c,
        ),
      )
    },
    [],
  )

  const reorderItems = useCallback(
    (collectionId: string, fromIdx: number, toIdx: number) => {
      setCollections((prev) =>
        prev.map((c) => {
          if (c.id !== collectionId) return c
          if (fromIdx === toIdx) return c
          const items = [...c.items]
          const [moved] = items.splice(fromIdx, 1)
          items.splice(toIdx, 0, moved)
          return { ...c, items, updatedAt: Date.now() }
        }),
      )
    },
    [],
  )

  const isSavedAnywhere = useCallback(
    (itemId: string, itemType: ItemType) =>
      collections.some((c) =>
        c.items.some((i) => i.id === itemId && i.type === itemType),
      ),
    [collections],
  )

  const getCollectionsContaining = useCallback(
    (itemId: string, itemType: ItemType) =>
      collections.filter((c) =>
        c.items.some((i) => i.id === itemId && i.type === itemType),
      ),
    [collections],
  )

  const totalSavedCount = collections.reduce(
    (sum, c) => sum + c.items.length,
    0,
  )

  return {
    collections,
    hydrated,
    createCollection,
    updateCollection,
    deleteCollection,
    toggleItem,
    removeItem,
    setItemNote,
    reorderItems,
    isSavedAnywhere,
    getCollectionsContaining,
    totalSavedCount,
  }
}

/** Shared Tailwind palette for collection colors. */
export const COLLECTION_COLOR_STYLES: Record<
  CollectionColor,
  { bg: string; soft: string; ring: string; dot: string }
> = {
  emerald: {
    bg: "bg-emerald-500",
    soft: "bg-emerald-500/10",
    ring: "ring-emerald-500/30",
    dot: "bg-emerald-500",
  },
  blue: {
    bg: "bg-blue-500",
    soft: "bg-blue-500/10",
    ring: "ring-blue-500/30",
    dot: "bg-blue-500",
  },
  rose: {
    bg: "bg-rose-500",
    soft: "bg-rose-500/10",
    ring: "ring-rose-500/30",
    dot: "bg-rose-500",
  },
  amber: {
    bg: "bg-amber-500",
    soft: "bg-amber-500/10",
    ring: "ring-amber-500/30",
    dot: "bg-amber-500",
  },
  violet: {
    bg: "bg-violet-500",
    soft: "bg-violet-500/10",
    ring: "ring-violet-500/30",
    dot: "bg-violet-500",
  },
  slate: {
    bg: "bg-slate-500",
    soft: "bg-slate-500/10",
    ring: "ring-slate-500/30",
    dot: "bg-slate-500",
  },
}

export const COLLECTION_COLORS: CollectionColor[] = [
  "emerald",
  "blue",
  "rose",
  "amber",
  "violet",
  "slate",
]
