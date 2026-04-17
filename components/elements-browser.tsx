"use client"

import { useMemo } from "react"
import { ArrowRight, LayoutGrid, Sparkles } from "lucide-react"
import {
  ELEMENT_LIST,
  ELEMENT_META,
  type ElementTag,
  type Platform,
  type Shot,
  getElementCounts,
  getShotsByElement,
} from "@/lib/inspiration-data"

type Props = {
  platform: Platform | "all"
  selectedElement: ElementTag | null
  setSelectedElement: (e: ElementTag | null) => void
  onOpenShot: (id: string) => void
}

/*
 * ElementsBrowser
 * ---------------------------------------------------------------------
 * Cross-cutting tab: browse shots by the UI primitives they contain
 * (Sidebar, Chart, Pricing card, …), regardless of app or category.
 *
 * Two modes:
 *   1. Overview  — grid of element tiles with counts + mini previews.
 *   2. Detail    — shots filtered by the selected element, with a rail
 *      of sibling elements for fast jumping.
 */
export function ElementsBrowser({
  platform,
  selectedElement,
  setSelectedElement,
  onOpenShot,
}: Props) {
  const counts = useMemo(() => getElementCounts(), [])

  if (!selectedElement) {
    return (
      <ElementsOverview
        counts={counts}
        platform={platform}
        onSelect={setSelectedElement}
      />
    )
  }

  return (
    <ElementsDetail
      tag={selectedElement}
      platform={platform}
      onChangeTag={setSelectedElement}
      onClear={() => setSelectedElement(null)}
      onOpenShot={onOpenShot}
    />
  )
}

/* ------------------------------------------------------------------ */
/* Overview — grid of element tiles                                   */
/* ------------------------------------------------------------------ */

function ElementsOverview({
  counts,
  platform,
  onSelect,
}: {
  counts: Record<ElementTag, number>
  platform: Platform | "all"
  onSelect: (tag: ElementTag) => void
}) {
  return (
    <div>
      <div className="mb-8 flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted-foreground mb-2">
            <Sparkles className="w-3.5 h-3.5 text-brand" />
            New
          </div>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">
            Browse by UI element
          </h2>
          <p className="text-muted-foreground mt-2 text-sm max-w-xl">
            Cross-cut the gallery by the primitives inside each screen —
            perfect when you want to study just paywalls, charts or sidebars
            across every app.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {ELEMENT_LIST.map((tag) => {
          const meta = ELEMENT_META[tag]
          const Icon = meta.icon
          const shots = getShotsByElement(tag).filter(
            (s) => platform === "all" || s.platform === platform,
          )
          const count = shots.length
          return (
            <button
              key={tag}
              onClick={() => onSelect(tag)}
              disabled={count === 0}
              className={`group text-left rounded-2xl bg-card border border-border overflow-hidden transition-all duration-200 ${
                count === 0
                  ? "opacity-40 cursor-not-allowed"
                  : "hover:border-foreground/20 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-foreground/5"
              }`}
            >
              {/* Mini preview mosaic */}
              <div className="relative aspect-[16/9] bg-muted grid grid-cols-3 gap-0.5 p-0.5">
                {shots.slice(0, 3).map((s) => (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    key={s.id}
                    src={s.thumb || "/placeholder.svg"}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ))}
                {Array.from({ length: Math.max(0, 3 - shots.length) }).map(
                  (_, i) => (
                    <div key={`ph-${i}`} className="bg-muted/60" />
                  ),
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/0 to-transparent pointer-events-none" />
              </div>

              {/* Body */}
              <div className="p-4 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-muted border border-border grid place-items-center shrink-0 text-foreground">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-foreground truncate">
                      {tag}
                    </h3>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {meta.blurb}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] tabular-nums text-muted-foreground shrink-0 mt-1">
                  {count}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Detail — shots that contain the selected element                   */
/* ------------------------------------------------------------------ */

function ElementsDetail({
  tag,
  platform,
  onChangeTag,
  onClear,
  onOpenShot,
}: {
  tag: ElementTag
  platform: Platform | "all"
  onChangeTag: (tag: ElementTag) => void
  onClear: () => void
  onOpenShot: (id: string) => void
}) {
  const meta = ELEMENT_META[tag]
  const Icon = meta.icon
  const shots = useMemo(
    () =>
      getShotsByElement(tag).filter(
        (s) => platform === "all" || s.platform === platform,
      ),
    [tag, platform],
  )

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <button
          onClick={onClear}
          className="hover:text-foreground transition-colors"
        >
          Elements
        </button>
        <span>/</span>
        <span className="text-foreground font-medium">{tag}</span>
      </nav>

      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <span className="w-12 h-12 rounded-2xl bg-muted border border-border grid place-items-center text-foreground shrink-0">
          <Icon className="w-5 h-5" />
        </span>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            {tag}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {meta.blurb} · {shots.length}{" "}
            {shots.length === 1 ? "example" : "examples"}
          </p>
        </div>
      </div>

      {/* Sibling rail — fast switch to another element */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-6 mb-2">
        {ELEMENT_LIST.map((t) => {
          const m = ELEMENT_META[t]
          const TIcon = m.icon
          const active = t === tag
          return (
            <button
              key={t}
              onClick={() => onChangeTag(t)}
              className={`inline-flex items-center gap-1.5 shrink-0 h-8 px-3 rounded-full text-xs transition-colors border ${
                active
                  ? "bg-foreground text-background border-foreground"
                  : "bg-background text-muted-foreground border-border hover:text-foreground hover:border-foreground/30"
              }`}
            >
              <TIcon className="w-3.5 h-3.5" />
              {t}
            </button>
          )
        })}
      </div>

      {/* Grid */}
      {shots.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-16 text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-muted grid place-items-center mb-4">
            <LayoutGrid className="w-5 h-5 text-muted-foreground" />
          </div>
          <p className="text-sm text-foreground font-medium">
            No {tag.toLowerCase()} examples in this platform yet
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Try switching platform or picking another element.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {shots.map((s) => (
            <ElementShotCard
              key={s.id}
              shot={s}
              onOpen={() => onOpenShot(s.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function ElementShotCard({
  shot,
  onOpen,
}: {
  shot: Shot
  onOpen: () => void
}) {
  const isIOS = shot.platform === "ios"
  return (
    <button
      onClick={onOpen}
      className="group text-left rounded-2xl bg-card border border-border hover:border-foreground/20 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-foreground/5"
    >
      <div
        className={`relative overflow-hidden ${
          isIOS
            ? "aspect-[3/4] bg-muted flex items-center justify-center p-6"
            : "aspect-[4/3] bg-muted"
        }`}
      >
        {isIOS ? (
          <div className="relative h-full aspect-[9/19.5] rounded-[2rem] bg-neutral-900 p-1.5 shadow-lg">
            <div className="relative h-full rounded-[1.7rem] overflow-hidden bg-background">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={shot.thumb || "/placeholder.svg"}
                alt={shot.title}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
            </div>
          </div>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={shot.thumb || "/placeholder.svg"}
            alt={shot.title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          />
        )}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-wider bg-background/85 backdrop-blur border border-border text-foreground rounded-full px-2 py-1">
            {shot.category}
          </span>
          <span className="text-[10px] uppercase tracking-wider bg-background/85 backdrop-blur border border-border text-muted-foreground rounded-full px-2 py-1">
            {isIOS ? "iOS" : "Web"}
          </span>
        </div>
      </div>

      <div className="p-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground truncate">
            {shot.title}
          </h3>
          <p className="text-xs text-muted-foreground truncate">
            {shot.subtitle}
          </p>
        </div>
        <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all shrink-0" />
      </div>
    </button>
  )
}
