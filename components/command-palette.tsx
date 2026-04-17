"use client"

/*
 * CommandPalette
 * -----------------------------------------------------------------
 * Full-screen search overlay modelled after Mobbin & Refero:
 *
 *   +---------------------------------------------------------+
 *   | [search input ....................]  [Web | iOS] [X]   |
 *   +------------------+--------------------------------------+
 *   | > Trending       |  Content specific to the selected    |
 *   | > Apps           |  left-nav category                   |
 *   | > Screen Types   |                                      |
 *   | > UI Elements    |  (e.g. trending searches,            |
 *   | > Flows          |   screen thumbnails, UI pill chips,  |
 *   | > Image Search   |   flow cards, text-in-screenshot...) |
 *   +------------------+--------------------------------------+
 *
 * Typing in the input filters across every content kind and the
 * results shift from "browse" mode to "search" mode — a grouped list
 * of matches (Apps, Screens, UI Elements, Flows) as seen in reference
 * image #3. Styling uses the project's tokens, not the reference ones.
 */

import { useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowRight,
  Bookmark,
  Clock,
  Compass,
  CornerDownLeft,
  Edit3,
  ImageIcon,
  LayoutGrid,
  LogIn,
  Monitor,
  Moon,
  MousePointerClick,
  Search,
  Shapes,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  TrendingUp,
  Upload,
  X,
  Zap,
} from "lucide-react"
import {
  SHOTS,
  FLOWS,
  MARKETING,
  ELEMENT_LIST,
  ELEMENT_META,
  type Platform as BasePlatform,
  type Shot,
} from "@/lib/inspiration-data"

/* Palette accepts the widened platform type used by gallery-home. */
type Platform = BasePlatform | "all"

/* ------------------------------------------------------------------ */
/* Left-nav categories                                                 */
/* ------------------------------------------------------------------ */

type NavId =
  | "trending"
  | "apps"
  | "screens"
  | "elements"
  | "flows"
  | "actions"

const NAV_ITEMS: {
  id: NavId
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { id: "trending", label: "Trending searches", icon: TrendingUp },
  { id: "apps",     label: "Apps",              icon: Smartphone },
  { id: "screens",  label: "Screen types",      icon: LayoutGrid },
  { id: "elements", label: "UI elements",       icon: Shapes },
  { id: "flows",    label: "Flows",             icon: Zap },
  { id: "actions",  label: "Quick actions",     icon: Sparkles },
]

/* Sample trending queries, mirroring image 4 */
const TRENDING_QUERIES = [
  "Paywall",
  "Tutorial",
  "Sign up",
  "Progress bar",
  "Login screen",
  "Settings menu",
  "Profile page",
  "Search bar",
  "Filter options",
  "Checkout",
]

/* Featured screen thumbnails for the Screens tab — reuses SHOTS */
const FEATURED_SCREENS = ["Checkout", "Dashboard", "Settings", "Onboarding", "Hero", "Feed"]

/* Featured flow cards */
const FEATURED_FLOWS: { label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { label: "Onboarding",        icon: Compass },
  { label: "Filtering & Sort",  icon: SlidersHorizontal },
  { label: "Editing profile",   icon: Edit3 },
  { label: "Logging in",        icon: LogIn },
]

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

type Props = {
  onClose: () => void
  onSubmit: () => void
  onSelect: (label: string) => void
  onToggleTheme: () => void
  recent: string[]
  platform: Platform
  setPlatform: (p: Platform) => void
}

export function CommandPalette({
  onClose,
  onSubmit,
  onSelect,
  onToggleTheme,
  recent,
  platform,
  setPlatform,
}: Props) {
  const [query, setQuery] = useState("")
  const [nav, setNav] = useState<NavId>("trending")
  const inputRef = useRef<HTMLInputElement>(null)

  /* Focus input + lock scroll */
  useEffect(() => {
    inputRef.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener("keydown", onKey)
    }
  }, [onClose])

  const isSearching = query.trim().length > 0
  const q = query.trim().toLowerCase()

  /* ---------- Result groups for search mode ---------- */

  const matches = (t: string) => t.toLowerCase().includes(q)

  const appResults = useMemo(
    () =>
      isSearching
        ? Array.from(new Set(SHOTS.map((s) => s.title)))
            .filter((t) => matches(t))
            .slice(0, 6)
        : [],
    [isSearching, q],
  )

  const screenResults = useMemo(
    () =>
      isSearching
        ? SHOTS.filter(
            (s) => matches(s.title) || matches(s.subtitle) || matches(s.category),
          ).slice(0, 8)
        : [],
    [isSearching, q],
  )

  const elementResults = useMemo(
    () => (isSearching ? ELEMENT_LIST.filter((t) => t.toLowerCase().includes(q)) : []),
    [isSearching, q],
  )

  const flowResults = useMemo(
    () =>
      isSearching
        ? FLOWS.filter((f) => matches(f.title) || matches(f.description) || matches(f.category)).slice(0, 6)
        : [],
    [isSearching, q],
  )

  const marketingResults = useMemo(
    () => (isSearching ? MARKETING.filter((m) => matches(m.title) || matches(m.site)).slice(0, 6) : []),
    [isSearching, q],
  )

  const noSearchMatches =
    isSearching &&
    appResults.length === 0 &&
    screenResults.length === 0 &&
    elementResults.length === 0 &&
    flowResults.length === 0 &&
    marketingResults.length === 0

  /* ---------- Render ---------- */

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      {/* Backdrop */}
      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-black/65 backdrop-blur-sm animate-in fade-in duration-150"
      />

      {/* Panel */}
      <div className="relative w-full max-w-5xl h-[min(82vh,720px)] rounded-3xl bg-card border border-border shadow-2xl shadow-foreground/20 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
        {/* -------- Header: search + platform + close -------- */}
        <header className="flex items-center gap-3 px-5 h-16 border-b border-border">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`${platform === "ios" ? "iOS" : "Web"} apps, screens, UI elements, flows or keywords…`}
            className="flex-1 h-10 bg-transparent outline-none text-base placeholder:text-muted-foreground text-foreground"
          />

          {/* Platform segmented control — mirrors reference image */}
          <div
            role="tablist"
            aria-label="Platform"
            className="hidden md:inline-flex items-center bg-muted border border-border rounded-full p-0.5"
          >
            {([
              { id: "web" as Platform, icon: Monitor,    label: "Web" },
              { id: "ios" as Platform, icon: Smartphone, label: "iOS" },
            ]).map((p) => {
              const active = platform === p.id
              const Icon = p.icon
              return (
                <button
                  key={p.id}
                  aria-label={p.label}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPlatform(p.id)}
                  className={`w-8 h-7 grid place-items-center rounded-full transition-colors ${
                    active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              )
            })}
          </div>

          <button
            aria-label="Close"
            onClick={onClose}
            className="w-9 h-9 grid place-items-center rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* -------- Body: left nav + right content -------- */}
        <div className="flex-1 min-h-0 flex">
          {/* Left nav */}
          <nav className="w-56 shrink-0 border-r border-border py-3 px-2 overflow-y-auto">
            {NAV_ITEMS.map((n) => {
              const Icon = n.icon
              const active = nav === n.id
              return (
                <button
                  key={n.id}
                  onClick={() => setNav(n.id)}
                  className={`w-full flex items-center gap-2.5 px-3 h-9 rounded-lg text-sm transition-colors text-left ${
                    active
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1 truncate">{n.label}</span>
                </button>
              )
            })}
          </nav>

          {/* Right content */}
          <div className="flex-1 min-w-0 overflow-y-auto px-8 py-6">
            {/* -------- Search mode: grouped matches -------- */}
            {isSearching && (
              <div className="flex flex-col gap-7">
                {noSearchMatches ? (
                  <EmptyState query={query} onSubmit={onSubmit} />
                ) : (
                  <>
                    {appResults.length > 0 && (
                      <ResultGroup title="Apps">
                        {appResults.map((t) => (
                          <ResultRow
                            key={t}
                            icon={Smartphone}
                            label={t}
                            onClick={() => {
                              onSelect(t)
                              onClose()
                            }}
                          />
                        ))}
                      </ResultGroup>
                    )}
                    {screenResults.length > 0 && (
                      <ResultGroup title="Screens">
                        {screenResults.map((s) => (
                          <ResultRow
                            key={s.id}
                            icon={LayoutGrid}
                            label={s.title}
                            hint={`${s.subtitle} · ${s.category}`}
                            onClick={() => {
                              onSelect(s.title)
                              onClose()
                            }}
                          />
                        ))}
                      </ResultGroup>
                    )}
                    {elementResults.length > 0 && (
                      <ResultGroup title="UI elements">
                        <div className="flex flex-wrap gap-2">
                          {elementResults.map((t) => {
                            const Icon = ELEMENT_META[t].icon
                            return (
                              <button
                                key={t}
                                onClick={() => {
                                  onSelect(t)
                                  onClose()
                                }}
                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-muted border border-border text-sm text-foreground hover:border-foreground/30 transition-colors"
                              >
                                <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                                {t}
                              </button>
                            )
                          })}
                        </div>
                      </ResultGroup>
                    )}
                    {flowResults.length > 0 && (
                      <ResultGroup title="Flows">
                        {flowResults.map((f) => (
                          <ResultRow
                            key={f.id}
                            icon={Zap}
                            label={f.title}
                            hint={f.description}
                            onClick={() => {
                              onSelect(f.title)
                              onClose()
                            }}
                          />
                        ))}
                      </ResultGroup>
                    )}
                    {marketingResults.length > 0 && (
                      <ResultGroup title="Marketing pages">
                        {marketingResults.map((m) => (
                          <ResultRow
                            key={m.id}
                            icon={LayoutGrid}
                            label={m.title}
                            hint={`${m.site} · ${m.sections.join(", ")}`}
                            onClick={() => {
                              onSelect(m.title)
                              onClose()
                            }}
                          />
                        ))}
                      </ResultGroup>
                    )}
                  </>
                )}
              </div>
            )}

            {/* -------- Browse mode: per-nav content -------- */}
            {!isSearching && nav === "trending" && (
              <BrowsePane
                title="Trending searches"
                description="What designers are looking for this week."
              >
                <ul className="flex flex-col">
                  {TRENDING_QUERIES.map((t, i) => (
                    <li key={t}>
                      <button
                        onClick={() => setQuery(t)}
                        className={`w-full flex items-center gap-3 py-3 text-left text-sm text-foreground hover:text-foreground transition-colors ${
                          i === 0 ? "" : "border-t border-border"
                        }`}
                      >
                        <TrendingUp className="w-4 h-4 text-muted-foreground shrink-0" />
                        <span className="flex-1">{t}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                    </li>
                  ))}
                </ul>

                {recent.length > 0 && (
                  <section className="mt-8">
                    <h4 className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                      Recent
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {recent.map((r) => (
                        <button
                          key={r}
                          onClick={() => {
                            onSelect(r)
                            onClose()
                          }}
                          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-muted border border-border text-xs text-foreground hover:border-foreground/30 transition-colors"
                        >
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          {r}
                        </button>
                      ))}
                    </div>
                  </section>
                )}
              </BrowsePane>
            )}

            {!isSearching && nav === "apps" && (
              <BrowsePane
                title="Apps"
                description="Browse designs from real shipped apps."
              >
                <div className="flex flex-wrap gap-2">
                  {Array.from(new Set(SHOTS.map((s) => s.title))).map((app) => (
                    <button
                      key={app}
                      onClick={() => setQuery(app)}
                      className="inline-flex items-center gap-2 h-9 px-3 rounded-full bg-muted border border-border text-sm text-foreground hover:border-foreground/30 transition-colors"
                    >
                      <span className="w-5 h-5 grid place-items-center rounded-md bg-background border border-border text-[10px] font-semibold">
                        {app.charAt(0)}
                      </span>
                      {app}
                    </button>
                  ))}
                </div>
              </BrowsePane>
            )}

            {!isSearching && nav === "screens" && (
              <BrowsePane
                title="Screen types"
                description="Jump straight into a common screen category."
              >
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {FEATURED_SCREENS.map((label) => {
                    const preview = SHOTS.find((s) => s.category === label)
                    return (
                      <button
                        key={label}
                        onClick={() => {
                          onSelect(label)
                          onClose()
                        }}
                        className="group text-left rounded-xl bg-card border border-border overflow-hidden hover:border-foreground/25 transition-colors"
                      >
                        <div className="aspect-[4/3] bg-muted">
                          {preview && <ShotThumb shot={preview} />}
                        </div>
                        <div className="px-3 py-2.5 flex items-center justify-between">
                          <span className="text-sm font-medium text-foreground">{label}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                        </div>
                      </button>
                    )
                  })}
                </div>
              </BrowsePane>
            )}

            {!isSearching && nav === "elements" && (
              <BrowsePane
                title="UI elements"
                description="Cross-cut the gallery by primitive components."
              >
                <div className="flex flex-wrap gap-2">
                  {ELEMENT_LIST.map((t) => {
                    const Icon = ELEMENT_META[t].icon
                    return (
                      <button
                        key={t}
                        onClick={() => {
                          onSelect(t)
                          onClose()
                        }}
                        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-muted border border-border text-sm text-foreground hover:border-foreground/30 transition-colors"
                      >
                        <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                        {t}
                      </button>
                    )
                  })}
                </div>
              </BrowsePane>
            )}

            {!isSearching && nav === "flows" && (
              <BrowsePane
                title="Flows"
                description="Step-through recordings of end-to-end journeys."
              >
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {FEATURED_FLOWS.map((f) => {
                    const Icon = f.icon
                    return (
                      <button
                        key={f.label}
                        onClick={() => {
                          onSelect(f.label)
                          onClose()
                        }}
                        className="group rounded-xl bg-muted border border-border p-4 text-left hover:border-foreground/25 transition-colors min-h-[96px] flex flex-col justify-between"
                      >
                        <span className="text-sm font-semibold text-foreground">{f.label}</span>
                        <Icon className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </button>
                    )
                  })}
                </div>
              </BrowsePane>
            )}

            {!isSearching && nav === "actions" && (
              <BrowsePane
                title="Quick actions"
                description="Fast shortcuts to common tasks."
              >
                <ul className="flex flex-col">
                  <ActionRow icon={Upload} label="Submit a new design" onRun={onSubmit} />
                  <ActionRow icon={Moon}   label="Toggle theme"        onRun={() => { onToggleTheme(); onClose(); }} />
                  <ActionRow icon={Bookmark} label="View collections"  onRun={() => { onSelect("Collections"); onClose(); }} />
                  <ActionRow icon={ImageIcon} label="Search by image"  onRun={() => { onSelect("Image search"); onClose(); }} />
                </ul>
              </BrowsePane>
            )}
          </div>
        </div>

        {/* -------- Footer: keyboard hints -------- */}
        <footer className="h-11 border-t border-border px-5 flex items-center justify-between text-[11px] text-muted-foreground bg-muted/30">
          <span className="inline-flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1 bg-background border border-border rounded">Tab</kbd>
              switch tab
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1 bg-background border border-border rounded">
                <CornerDownLeft className="w-2.5 h-2.5" />
              </kbd>
              select
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1 bg-background border border-border rounded">Esc</kbd>
              close
            </span>
          </span>
          <span className="hidden sm:inline">{SHOTS.length + FLOWS.length + MARKETING.length} items indexed</span>
        </footer>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Subcomponents                                                       */
/* ------------------------------------------------------------------ */

function BrowsePane({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <section>
      <header className="mb-5">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        {description && (
          <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
        )}
      </header>
      {children}
    </section>
  )
}

function ResultGroup({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section>
      <h4 className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2">
        {title}
      </h4>
      <div>{children}</div>
    </section>
  )
}

function ResultRow({
  icon: Icon,
  label,
  hint,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  hint?: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-2 py-2.5 rounded-lg text-left hover:bg-muted/60 transition-colors"
    >
      <span className="w-8 h-8 grid place-items-center rounded-lg bg-muted border border-border shrink-0">
        <Icon className="w-3.5 h-3.5 text-foreground" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-foreground truncate">{label}</p>
        {hint && <p className="text-xs text-muted-foreground truncate">{hint}</p>}
      </div>
      <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
    </button>
  )
}

function ActionRow({
  icon: Icon,
  label,
  onRun,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  onRun: () => void
}) {
  return (
    <li>
      <button
        onClick={onRun}
        className="w-full flex items-center gap-3 py-3 border-t border-border first:border-0 text-left hover:text-foreground transition-colors"
      >
        <Icon className="w-4 h-4 text-muted-foreground" />
        <span className="flex-1 text-sm text-foreground">{label}</span>
        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
      </button>
    </li>
  )
}

function EmptyState({
  query,
  onSubmit,
}: {
  query: string
  onSubmit: () => void
}) {
  return (
    <div className="text-center py-12">
      <div className="w-12 h-12 mx-auto rounded-2xl bg-muted grid place-items-center mb-4">
        <Search className="w-5 h-5 text-muted-foreground" />
      </div>
      <p className="text-sm font-medium text-foreground">
        No matches for "{query}"
      </p>
      <p className="text-xs text-muted-foreground mt-1 mb-5">
        Try another keyword, or submit your own take on it.
      </p>
      <button
        onClick={onSubmit}
        className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors"
      >
        <Upload className="w-3.5 h-3.5" />
        Submit a design
      </button>
    </div>
  )
}

function ShotThumb({ shot }: { shot: Shot }) {
  /* eslint-disable-next-line @next/next/no-img-element */
  return <img src={shot.thumb || "/placeholder.svg"} alt="" className="w-full h-full object-cover" />
}

/* Prevent unused-warn for icons only referenced in JSX types */
void MousePointerClick
