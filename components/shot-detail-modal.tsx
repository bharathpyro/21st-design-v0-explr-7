"use client"

import { useEffect } from "react"
import { ArrowRight, Eye, Heart, Share2, Sparkles, X } from "lucide-react"
import {
  ELEMENT_META,
  getSimilarShots,
  type ElementTag,
  type Shot,
} from "@/lib/inspiration-data"
import { SaveToCollection } from "@/components/save-to-collection"

type Props = {
  shot: Shot
  liked: boolean
  onLike: () => void
  onClose: () => void
  onOpenShot: (id: string) => void
  onOpenElement: (tag: ElementTag) => void
}

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`)

/*
 * ShotDetailModal
 * ---------------------------------------------------------------------
 * Large modal for deep-dive on a single shot. Contains:
 *  - Hero image (phone-framed if iOS)
 *  - Meta, save, like, share
 *  - Element chips (clickable → jumps to Elements tab)
 *  - "More like this" rail of 6 similar shots by score
 */
export function ShotDetailModal({
  shot,
  liked,
  onLike,
  onClose,
  onOpenShot,
  onOpenElement,
}: Props) {
  const isIOS = shot.platform === "ios"
  const similar = getSimilarShots(shot, 6)

  /* Lock scroll, Esc to close */
  useEffect(() => {
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-start md:items-center justify-center p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shot-detail-title"
    >
      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/60 backdrop-blur-sm animate-in fade-in duration-200"
      />

      <div className="relative w-full max-w-[1200px] max-h-[calc(100vh-3rem)] overflow-hidden rounded-2xl bg-background border border-border shadow-2xl shadow-foreground/20 animate-in fade-in zoom-in-95 duration-200 flex flex-col">
        {/* Top bar */}
        <header className="flex items-center justify-between gap-4 px-5 py-3 border-b border-border shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-brand text-brand-foreground grid place-items-center font-semibold text-xs shrink-0">
              {shot.title[0]}
            </div>
            <div className="min-w-0">
              <h2
                id="shot-detail-title"
                className="text-sm font-semibold text-foreground truncate"
              >
                {shot.title}
              </h2>
              <p className="text-xs text-muted-foreground truncate">
                {shot.subtitle} · by {shot.author}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <IconAction
              label={liked ? "Unlike" : "Like"}
              onClick={onLike}
              pressed={liked}
            >
              <Heart
                className={`w-4 h-4 ${liked ? "fill-rose-500 text-rose-500" : ""}`}
              />
            </IconAction>
            <IconAction label="Share" onClick={() => {}}>
              <Share2 className="w-4 h-4" />
            </IconAction>
            <SaveToCollection
              itemId={shot.id}
              itemType="shot"
              variant="outline"
              size="md"
            />
            <button
              onClick={onClose}
              aria-label="Close"
              className="ml-1 w-9 h-9 grid place-items-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid lg:grid-cols-[1fr_340px] gap-0">
            {/* Hero image */}
            <div
              className={`relative ${isIOS ? "bg-muted/40 p-10 flex items-center justify-center" : "bg-muted"}`}
            >
              {isIOS ? (
                <div className="relative w-full max-w-[320px] aspect-[9/19.5] rounded-[2.4rem] bg-neutral-900 p-2 shadow-2xl shadow-foreground/20">
                  <div className="relative h-full rounded-[2rem] overflow-hidden bg-background">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={shot.thumb || "/placeholder.svg"}
                      alt={shot.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-5 rounded-full bg-neutral-900" />
                  </div>
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={shot.thumb || "/placeholder.svg"}
                  alt={shot.title}
                  className="w-full aspect-[4/3] object-cover"
                />
              )}
            </div>

            {/* Sidebar */}
            <aside className="p-6 flex flex-col gap-6 border-t lg:border-t-0 lg:border-l border-border bg-card">
              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <StatTile
                  label="Views"
                  value={fmt(shot.views)}
                  icon={<Eye className="w-3.5 h-3.5" />}
                />
                <StatTile
                  label="Likes"
                  value={fmt(shot.likes + (liked ? 1 : 0))}
                  icon={<Heart className="w-3.5 h-3.5" />}
                />
              </div>

              {/* Meta list */}
              <dl className="space-y-3 text-sm">
                <MetaRow label="Category" value={shot.category} />
                <MetaRow
                  label="Platform"
                  value={shot.platform === "ios" ? "iOS" : "Web"}
                />
                <MetaRow label="Designer" value={shot.author} />
              </dl>

              {/* Elements */}
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  UI elements
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {shot.elements.map((e) => {
                    const Icon = ELEMENT_META[e].icon
                    return (
                      <button
                        key={e}
                        onClick={() => onOpenElement(e)}
                        className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full text-xs bg-muted text-foreground border border-border hover:bg-background hover:border-foreground/30 transition-colors"
                      >
                        <Icon className="w-3 h-3 text-muted-foreground" />
                        {e}
                      </button>
                    )
                  })}
                </div>
              </div>
            </aside>
          </div>

          {/* More like this */}
          {similar.length > 0 && (
            <section className="px-6 md:px-8 py-8 border-t border-border">
              <div className="flex items-end justify-between mb-5">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-brand mb-1">
                    <Sparkles className="w-3 h-3" />
                    More like this
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">
                    Similar to {shot.title}
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground hidden md:block">
                  Based on category, platform, and shared UI elements.
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {similar.map((s) => (
                  <SimilarCard
                    key={s.id}
                    shot={s}
                    onOpen={() => onOpenShot(s.id)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------ atoms ------------------------------ */

function IconAction({
  children,
  label,
  onClick,
  pressed,
}: {
  children: React.ReactNode
  label: string
  onClick: () => void
  pressed?: boolean
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      className={`w-9 h-9 grid place-items-center rounded-full border transition-colors ${
        pressed
          ? "bg-muted border-border text-foreground"
          : "bg-background border-border text-foreground hover:bg-muted"
      }`}
    >
      {children}
    </button>
  )
}

function StatTile({
  label,
  value,
  icon,
}: {
  label: string
  value: string
  icon: React.ReactNode
}) {
  return (
    <div className="rounded-lg bg-muted border border-border px-3 py-2.5">
      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
        {icon}
        {label}
      </span>
      <p className="text-lg font-semibold text-foreground tabular-nums mt-0.5">
        {value}
      </p>
    </div>
  )
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm text-foreground font-medium">{value}</dd>
    </div>
  )
}

function SimilarCard({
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
      className="group text-left rounded-xl bg-card border border-border hover:border-foreground/20 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-foreground/5"
    >
      <div
        className={`relative overflow-hidden ${
          isIOS ? "aspect-[3/4] bg-muted" : "aspect-[4/3] bg-muted"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={shot.thumb || "/placeholder.svg"}
          alt={shot.title}
          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
        />
      </div>
      <div className="p-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-[13px] font-medium text-foreground truncate">
            {shot.title}
          </h4>
          <ArrowRight className="w-3 h-3 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all shrink-0" />
        </div>
        <p className="text-[11px] text-muted-foreground truncate mt-0.5">
          {shot.category} · {isIOS ? "iOS" : "Web"}
        </p>
      </div>
    </button>
  )
}
