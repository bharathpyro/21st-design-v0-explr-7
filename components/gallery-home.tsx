"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import {
  Search,
  Moon,
  Sun,
  Bookmark,
  Heart,
  Eye,
  ArrowUpRight,
  Upload,
  Sparkles,
  X,
  LayoutGrid,
  LayoutDashboard,
  Rocket,
  Tag,
  Settings2,
  Newspaper,
  ShoppingBag,
  Crown,
  Star,
  HelpCircle,
  MousePointerClick,
  UserPlus,
  CreditCard,
  Zap,
  ChevronRight,
  ChevronLeft,
  CornerDownLeft,
  Command,
  TrendingUp,
  Clock,
  ThumbsUp,
  Smartphone,
  Monitor,
  Play,
  Link2,
  Activity,
  Building2,
  Timer,
  Check,
  ChevronDown,
  Code2,
  FileImage,
  FolderOpen,
  Plus,
  Shapes,
  SlidersHorizontal,
} from "lucide-react"

/* Shared data + helpers */
import {
  SHOTS,
  FLOWS,
  MARKETING,
  MEDIA_META,
  ELEMENT_META,
  ELEMENT_LIST,
  getMedia,
  getSimilarFlows,
  type Platform as BasePlatform,
  type MediaType,
  type Shot,
  type MarketingPage,
  type Flow,
  type ElementTag,
} from "@/lib/inspiration-data"
import {
  parseGalleryCaptureHash,
  galleryHashToPreset,
} from "@/lib/gallery-capture-hash"

/* Feature components */
import { SaveToCollection } from "@/components/save-to-collection"
import {
  CollectionsScreen,
  CollectionDetailScreen,
} from "@/components/collections-screen"
import { ElementsBrowser } from "@/components/elements-browser"
import { ShotDetailModal } from "@/components/shot-detail-modal"
import { FiltersDrawer } from "@/components/filters-drawer"
import { CommandPalette } from "@/components/command-palette"
import { useCollections } from "@/hooks/use-collections"

/* ================================================================== */
/* LOCAL TYPES                                                         */
/* ================================================================== */

/** Platform filter across the gallery — supports "all" in addition to real platforms. */
type Platform = BasePlatform | "all"
type Tab = "shots" | "marketing" | "flows" | "elements"
type Sort = "popular" | "newest" | "liked"
/** Top-level navigation view. */
type View = "gallery" | "collections" | "collection-detail"

/* ================================================================== */
/* LOCAL UI META                                                       */
/* ================================================================== */

/* Category icon map */
const CATEGORY_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  All: LayoutGrid,
  Hero: Crown,
  Dashboard: LayoutDashboard,
  Onboarding: Rocket,
  Pricing: Tag,
  Settings: Settings2,
  Feed: Newspaper,
  "E-commerce": ShoppingBag,
  Features: Star,
  Testimonials: Sparkles,
  CTA: MousePointerClick,
  FAQ: HelpCircle,
  "Sign-up": UserPlus,
  Checkout: CreditCard,
  Upgrade: Zap,
}

/* ================================================================== */
/* MAIN                                                                */
/* ================================================================== */

export function GalleryHome({
  onSubmit,
  onSubmitCode,
}: {
  onSubmit: () => void
  onSubmitCode: () => void
}) {
  const [tab, setTab] = useState<Tab>("shots")
  /* Platform defaults to "web"; "all" is a legal type but never the user default
   * since the segmented control only exposes Web / iOS. */
  const [platform, setPlatform] = useState<Platform>("web")

  /* ---- Multi-select filter state ----
   * Each facet is now an array. An empty array means "no filter applied"
   * (i.e. the old "All" semantics) and keeps predicates simple.
   */
  const [categoryFilters, setCategoryFilters] = useState<string[]>([])
  const [mediaTypeFilters, setMediaTypeFilters] = useState<MediaType[]>([])
  const [industryFilters, setIndustryFilters] = useState<string[]>([])
  const [componentFilters, setComponentFilters] = useState<ElementTag[]>([])

  const [sort, setSort] = useState<Sort>("popular")
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set())
  const [likes, setLikes] = useState<Set<string>>(new Set())
  const [dark, setDark] = useState(true)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [recent, setRecent] = useState<string[]>([])
  const [activeFlow, setActiveFlow] = useState<Flow | null>(null)
  /* selectedElement drives detail-page navigation (single element).
   * The Components dropdown writes multi-select filters via componentFilters. */
  const [selectedElement, setSelectedElement] = useState<ElementTag | null>(null)
  const [filtersDrawerOpen, setFiltersDrawerOpen] = useState(false)
  /** Figma capture: open Sort facet menu on load */
  const [figmaOpenSortMenu, setFigmaOpenSortMenu] = useState(false)
  const skipNextFacetReset = useRef(false)

  /* Whether we're in the element detail sub-page. Drives hero visibility. */
  const inElementDetail = tab === "elements" && selectedElement !== null

  /* Theme: toggle .dark on <html> */
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
  }, [dark])

  /* Figma / MCP capture: hydrate UI from #…&g.screen=… params (with figmacapture). */
  useEffect(() => {
    const apply = () => {
      const parsed = parseGalleryCaptureHash(window.location.hash)
      if (!parsed) return
      const p = galleryHashToPreset(parsed)
      skipNextFacetReset.current = true
      queueMicrotask(() => {
        setTab(p.tab)
        setDark(!p.light)
        setMediaTypeFilters(p.mediaTypeFilters)
        setIndustryFilters(p.industryFilters)
        setCategoryFilters(p.categoryFilters)
        setComponentFilters(p.componentFilters)
        setSort(p.sort)
        setSelectedElement(p.selectedElement)
        setFiltersDrawerOpen(p.filtersDrawerOpen)
        setPaletteOpen(p.paletteOpen)
        setFigmaOpenSortMenu(p.openSortMenu)
      })
    }
    apply()
    window.addEventListener("hashchange", apply)
    return () => window.removeEventListener("hashchange", apply)
  }, [])

  /* Reset tab-specific filters when switching tabs so old state doesn't linger.
   * Category/industry vocab changes per tab; media/components are cross-cutting
   * but we reset them too so users see a clean slate. */
  useEffect(() => {
    if (skipNextFacetReset.current) {
      skipNextFacetReset.current = false
      return
    }
    setCategoryFilters([])
    setIndustryFilters([])
  }, [tab])

  /* Global ⌘K / Ctrl+K shortcut */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const toggleSet = (s: Set<string>, id: string) => {
    const next = new Set(s)
    next.has(id) ? next.delete(id) : next.add(id)
    return next
  }

  /* Categories depend on tab. No "All" entry — empty selection is the signal. */
  const categories = useMemo(() => {
    if (tab === "marketing") {
      return ["Hero", "Features", "Pricing", "Testimonials", "CTA", "FAQ"]
    }
    if (tab === "flows") {
      return ["Sign-up", "Checkout", "Onboarding", "Upgrade"]
    }
    return ["Hero", "Dashboard", "Onboarding", "Pricing", "Settings", "Feed", "E-commerce"]
  }, [tab])

  /* Helpers keep predicates readable. OR semantics within a facet; AND across. */
  const matchesCategoryShot = (cat: string) =>
    categoryFilters.length === 0 || categoryFilters.includes(cat)
  const matchesCategoryMarketing = (m: MarketingPage) =>
    categoryFilters.length === 0 ||
    categoryFilters.includes(m.category) ||
    m.sections.some((s) => categoryFilters.includes(s))
  const matchesMedia = (id: string) =>
    mediaTypeFilters.length === 0 ||
    mediaTypeFilters.includes(getMedia(id) as MediaType)
  const matchesIndustry = (ind?: string) =>
    industryFilters.length === 0 || (ind ? industryFilters.includes(ind) : false)

  /* Filtered shots for current tab */
  const shotsFiltered = useMemo(() => {
    let list = SHOTS
    if (platform !== "all") list = list.filter((s) => s.platform === platform)
    list = list.filter((s) => matchesCategoryShot(s.category) && matchesMedia(s.id))
    if (sort === "popular") list = [...list].sort((a, b) => b.views - a.views)
    else if (sort === "liked") list = [...list].sort((a, b) => b.likes - a.likes)
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [platform, categoryFilters, mediaTypeFilters, sort])

  const marketingFiltered = useMemo(() => {
    let list = MARKETING
    list = list.filter((m) => matchesCategoryMarketing(m) && matchesMedia(m.id))
    if (sort === "popular") list = [...list].sort((a, b) => b.views - a.views)
    else if (sort === "liked") list = [...list].sort((a, b) => b.likes - a.likes)
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryFilters, mediaTypeFilters, sort])

  const flowsFiltered = useMemo(() => {
    let list = FLOWS
    if (platform !== "all") list = list.filter((f) => f.platform === platform)
    list = list.filter(
      (f) =>
        matchesCategoryShot(f.category) &&
        matchesIndustry(f.industry) &&
        matchesMedia(f.id),
    )
    if (sort === "popular") list = [...list].sort((a, b) => b.views - a.views)
    else if (sort === "liked") list = [...list].sort((a, b) => b.likes - a.likes)
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [platform, categoryFilters, industryFilters, mediaTypeFilters, sort])

  const handlePaletteSelect = (label: string) => {
    setRecent((r) => [label, ...r.filter((x) => x !== label)].slice(0, 4))
    setPaletteOpen(false)
  }

  const resetAllFilters = () => {
    setCategoryFilters([])
    setIndustryFilters([])
    setMediaTypeFilters([])
    setComponentFilters([])
    /* Platform resets to the safe user default — never "all", since the
     * segmented UI only offers Web or iOS. */
    setPlatform("web")
    setSelectedElement(null)
  }

  /* Platform deliberately excluded — it's a top-level selector (Web vs iOS),
   * not an opt-in filter. selectedElement also excluded because it's
   * navigation state, not a filter. */
  const activeFilterCount =
    (categoryFilters.length > 0 ? 1 : 0) +
    (industryFilters.length > 0 ? 1 : 0) +
    (mediaTypeFilters.length > 0 ? 1 : 0) +
    (componentFilters.length > 0 ? 1 : 0)

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* --------------------------------------------------------------
       * LAYER 1 — Identity, global search & account actions.
       * Slim, persistent. No filtering controls live here.
       * ----------------------------------------------------------- */}
      <TopNav
        dark={dark}
        onToggleDark={() => setDark((v) => !v)}
        onOpenPalette={() => setPaletteOpen(true)}
        onSubmit={onSubmit}
        onSubmitCode={onSubmitCode}
        platform={platform}
        setPlatform={setPlatform}
      />

      {/* Hero — hidden on element detail sub-page so focus stays on content */}
      {!inElementDetail && <Hero onSubmit={onSubmit} />}

      {/* Content tabs — always visible */}
      <PrimaryNavigation
        tab={tab}
        setTab={setTab}
        counts={{
          shots: SHOTS.length,
          marketing: MARKETING.length,
          flows: FLOWS.length,
        }}
      />

      {/* Refinement bar — always visible (including element detail) */}
      <RefinementBar
        tab={tab}
        mediaTypeFilters={mediaTypeFilters}
        setMediaTypeFilters={setMediaTypeFilters}
        categoryFilters={categoryFilters}
        setCategoryFilters={setCategoryFilters}
        categories={categories}
        industryFilters={industryFilters}
        setIndustryFilters={setIndustryFilters}
        componentFilters={componentFilters}
        setComponentFilters={setComponentFilters}
        sort={sort}
        setSort={setSort}
        figmaOpenSortMenu={figmaOpenSortMenu}
        resultCount={
          tab === "shots"
            ? shotsFiltered.length
            : tab === "marketing"
              ? marketingFiltered.length
              : tab === "flows"
                ? flowsFiltered.length
                : 0
        }
        activeFilterCount={activeFilterCount}
        onClear={resetAllFilters}
        onOpenMoreFilters={() => setFiltersDrawerOpen(true)}
      />

      {/* Results grid (header line lives in RefinementBar) */}
      <div className="max-w-[1320px] mx-auto px-6 py-8">
        {tab === "shots" && (
          <ShotsGrid
            shots={shotsFiltered}
            bookmarks={bookmarks}
            likes={likes}
            onBookmark={(id) => setBookmarks((s) => toggleSet(s, id))}
            onLike={(id) => setLikes((s) => toggleSet(s, id))}
            onReset={resetAllFilters}
          />
        )}
        {tab === "marketing" && (
          <MarketingGrid
            pages={marketingFiltered}
            bookmarks={bookmarks}
            onBookmark={(id) => setBookmarks((s) => toggleSet(s, id))}
            onReset={resetAllFilters}
          />
        )}
        {tab === "flows" && (
          <FlowsGrid
            flows={flowsFiltered}
            bookmarks={bookmarks}
            onBookmark={(id) => setBookmarks((s) => toggleSet(s, id))}
            onOpen={(flow) => setActiveFlow(flow)}
            onReset={resetAllFilters}
          />
        )}
        {tab === "elements" && (
          <ElementsBrowser
            platform={platform}
            selectedElement={selectedElement}
            setSelectedElement={setSelectedElement}
            onOpenShot={(id) => console.log("[v0] open shot", id)}
          />
        )}
      </div>

      {/* Flow detail modal */}
      {activeFlow && (
        <FlowDetailModal
          flow={activeFlow}
          bookmarked={bookmarks.has(activeFlow.id)}
          onBookmark={() => setBookmarks((s) => toggleSet(s, activeFlow.id))}
          onClose={() => setActiveFlow(null)}
          related={FLOWS.filter(
            (f) => f.id !== activeFlow.id && (f.category === activeFlow.category || f.industry === activeFlow.industry),
          ).slice(0, 3)}
          onOpenRelated={(flow) => setActiveFlow(flow)}
        />
      )}

      {/* More-filters drawer */}
      <FiltersDrawer
        open={filtersDrawerOpen}
        onClose={() => setFiltersDrawerOpen(false)}
        tab={tab}
        platform={platform}
        setPlatform={setPlatform}
        mediaTypeFilters={mediaTypeFilters}
        setMediaTypeFilters={setMediaTypeFilters}
        categoryFilters={categoryFilters}
        setCategoryFilters={setCategoryFilters}
        categories={categories}
        industryFilters={industryFilters}
        setIndustryFilters={setIndustryFilters}
        componentFilters={componentFilters}
        setComponentFilters={setComponentFilters}
        resultCount={
          tab === "shots"
            ? shotsFiltered.length
            : tab === "marketing"
              ? marketingFiltered.length
              : tab === "flows"
                ? flowsFiltered.length
                : 0
        }
        onReset={resetAllFilters}
      />

      {/* Command palette */}
      {paletteOpen && (
        <CommandPalette
          onClose={() => setPaletteOpen(false)}
          onSubmit={() => {
            setPaletteOpen(false)
            onSubmit()
          }}
          onSelect={handlePaletteSelect}
          onToggleTheme={() => setDark((v) => !v)}
          recent={recent}
          platform={platform}
          setPlatform={setPlatform}
        />
      )}
    </div>
  )
}

/* ================================================================== */
/* LOGO                                                                */
/* ================================================================== */

function BrandLogo() {
  return (
    <a href="#" className="flex items-center gap-2.5 shrink-0 group" aria-label="21 Design — home">
      <div className="relative w-9 h-9 rounded-xl bg-foreground text-background grid place-items-center shadow-sm ring-1 ring-border">
        {/* Geometric monogram: 2 over 1 with subtle rotation */}
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden>
          <path
            d="M5.5 8.5c0-1.7 1.3-3 3-3s3 1.3 3 3c0 1-.5 1.8-1.3 2.4L5.5 14.5h6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 6.5l2-1v9"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="absolute -right-0.5 -top-0.5 w-2 h-2 rounded-full bg-brand ring-2 ring-background" />
      </div>
      <div className="hidden sm:flex items-baseline gap-2">
        <span className="font-semibold tracking-tight text-foreground text-[15px]">Twenty-One</span>
        <span className="text-[11px] font-medium text-muted-foreground tracking-wide uppercase">Design</span>
      </div>
    </a>
  )
}

/* ================================================================== */
/* TOP NAV                                                             */
/* ================================================================== */

/*
 * TopNav — minimal identity row. Holds brand, search, theme, collections,
 * submit, and profile. Deliberately has no filtering or platform controls
 * so users aren't asked to make browsing decisions in two places.
 */
function TopNav({
  dark,
  onToggleDark,
  onOpenPalette,
  onSubmit,
  onSubmitCode,
  platform,
  setPlatform,
}: {
  dark: boolean
  onToggleDark: () => void
  onOpenPalette: () => void
  onSubmit: () => void
  onSubmitCode: () => void
  platform: Platform
  setPlatform: (p: Platform) => void
}) {
  return (
    <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-md border-b border-border">
      <div className="max-w-[1320px] mx-auto px-6 h-14 flex items-center gap-3">
        <BrandLogo />

        {/* Platform segmented control — Web / iOS only, no "All" option */}
        <div
          role="tablist"
          aria-label="Platform"
          className="hidden md:inline-flex items-center bg-muted border border-border rounded-full p-0.5 ml-1"
        >
          {([
            { id: "web" as Platform, label: "Web",  icon: Monitor },
            { id: "ios" as Platform, label: "iOS",  icon: Smartphone },
          ]).map((p) => {
            const active = platform === p.id
            const Icon = p.icon
            return (
              <button
                key={p.id}
                role="tab"
                aria-selected={active}
                onClick={() => setPlatform(p.id)}
                className={`inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-xs font-medium transition-all ${
                  active
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {p.label}
              </button>
            )
          })}
        </div>

        {/* Divider */}
        <div className="hidden md:block h-5 w-px bg-border" aria-hidden />

        {/* Search */}
        <button
          onClick={onOpenPalette}
          className="flex-1 max-w-xl hidden sm:flex items-center gap-2 h-9 bg-muted hover:bg-muted/70 border border-border rounded-full pl-4 pr-2 text-sm text-muted-foreground transition-colors"
        >
          <Search className="w-4 h-4" />
          <span className="flex-1 text-left">Search shots, designs, authors…</span>
          <kbd className="hidden md:inline-flex items-center gap-1 text-[10px] text-muted-foreground bg-background border border-border rounded px-1.5 py-0.5">
            <span className="text-[11px] leading-none">⌘</span>
            <span>K</span>
          </kbd>
        </button>

        <div className="flex items-center gap-1 ml-auto">
          <IconBtn label="Theme" onClick={onToggleDark}>
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </IconBtn>
          <IconBtn label="Collections">
            <Bookmark className="w-4 h-4" />
          </IconBtn>
          <SplitSubmitButton onSubmitDesign={onSubmit} onSubmitCode={onSubmitCode} />
          <div className="w-8 h-8 rounded-full bg-brand grid place-items-center text-brand-foreground font-semibold text-xs ml-1">
            B
          </div>
        </div>
      </div>
    </header>
  )
}

function IconBtn({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode
  label: string
  onClick?: () => void
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="w-9 h-9 grid place-items-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
    >
      {children}
    </button>
  )
}

/*
 * SplitSubmitButton — "GitHub Code" / "Stripe Add" pattern.
 * Primary action clicks the default flow; chevron opens a menu for secondary types.
 * Scales by adding more items (Figma import, video walkthrough, etc.) without bloating the nav.
 */
function SplitSubmitButton({
  onSubmitDesign,
  onSubmitCode,
}: {
  onSubmitDesign: () => void
  onSubmitCode: () => void
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", onClick)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onClick)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const items = [
    {
      key: "design",
      icon: FileImage,
      label: "Upload design",
      description: "Images, videos, screen flows",
      onRun: onSubmitDesign,
    },
    {
      key: "code",
      icon: Code2,
      label: "Code snippet",
      description: "Share a component or pattern",
      onRun: onSubmitCode,
    },
  ]

  return (
    <div ref={rootRef} className="relative ml-1">
      <div className="inline-flex items-stretch">
        {/* Primary action */}
        <button
          onClick={onSubmitDesign}
          className="inline-flex items-center gap-1.5 bg-foreground hover:bg-foreground/90 text-background text-sm font-medium pl-3.5 pr-3 py-2 rounded-l-full transition-colors"
        >
          <Upload className="w-3.5 h-3.5" />
          Submit
        </button>
        {/* Visual separator */}
        <span className="w-px bg-background/25" aria-hidden />
        {/* Menu toggle */}
        <button
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="Show submission options"
          className="inline-flex items-center bg-foreground hover:bg-foreground/90 text-background px-2 py-2 rounded-r-full transition-colors"
        >
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 mt-2 w-64 rounded-xl bg-popover border border-border shadow-2xl shadow-foreground/10 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150 z-50"
        >
          <p className="px-3 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            What are you sharing?
          </p>
          {items.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.key}
                role="menuitem"
                onClick={() => {
                  setOpen(false)
                  item.onRun()
                }}
                className="w-full flex items-start gap-3 px-3 py-2.5 text-left hover:bg-muted transition-colors"
              >
                <span className="w-8 h-8 shrink-0 rounded-lg bg-muted border border-border grid place-items-center text-foreground">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-foreground">{item.label}</span>
                  <span className="block text-xs text-muted-foreground">{item.description}</span>
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ================================================================== */
/* HERO                                                                */
/* ================================================================== */

function Hero({ onSubmit }: { onSubmit: () => void }) {
  return (
    <section className="max-w-[1320px] mx-auto px-6 pt-8 pb-2">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-hero text-hero-foreground px-8 py-12 md:px-12 md:py-14">
        {/* Dot-grid texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
          aria-hidden
        />
        {/* Soft glow */}
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[50%] h-56 rounded-full blur-3xl opacity-25"
          style={{ background: "radial-gradient(closest-side, oklch(0.78 0.17 158), transparent)" }}
          aria-hidden
        />

        <div className="relative max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs text-white/60 bg-white/5 border border-white/10 rounded-full px-3 py-1 mb-5">
            <Sparkles className="w-3 h-3 text-brand" />
            Over 12,000 real-world screens, curated weekly
          </div>
          <h1 className="text-balance text-4xl md:text-5xl font-semibold tracking-tight leading-[1.08]">
            Discover real-world designs that actually shipped.
          </h1>
          <p className="text-pretty text-white/55 mt-4 text-base leading-relaxed max-w-xl">
            A living library of websites, app shots, and complete user flows. Study patterns, save ideas, and submit your own work.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              onClick={onSubmit}
              className="inline-flex items-center gap-2 bg-brand hover:opacity-90 text-brand-foreground text-sm font-medium px-5 py-2.5 rounded-full transition-opacity"
            >
              <Upload className="w-4 h-4" />
              Submit your design
            </button>
            <a
              href="#browse"
              className="inline-flex items-center gap-2 text-sm text-white border border-white/15 hover:border-white/30 bg-white/5 hover:bg-white/10 px-5 py-2.5 rounded-full transition-colors"
            >
              Browse gallery
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <dl className="mt-8 flex items-center gap-8">
            {([["12k+", "Shots"], ["1.8k", "Flows"], ["340", "Contributors"]] as const).map(([k, v]) => (
              <div key={v}>
                <dt className="text-2xl font-semibold">{k}</dt>
                <dd className="text-xs text-white/45 uppercase tracking-wider mt-0.5">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

/* ================================================================== */
/* LAYER 2 — PRIMARY NAVIGATION (Platform + Content tabs)              */
/* ================================================================== */

/*
 * Why this exists:
 *
 * Mobbin and Refero separate "platform" from "content type" visually because
 * they answer two very different questions — "where does this design live?"
 * vs "what kind of asset am I looking at?". When both live in a single row
 * or a single dropdown, users have to mentally parse the mixed axes.
 *
 * We dedicate a sticky block to this with two rows:
 *   1. A large, centered segmented control for platform.
 *   2. An underline tab row for content type, sized larger than the refinement
 *      filters below so the hierarchy reads correctly.
 *
 * The whole block sticks directly under the slim top nav. As the user scrolls,
 * platform + content stay visible — the refinement bar pins below them.
 */
function PrimaryNavigation({
  tab,
  setTab,
  counts,
}: {
  tab: Tab
  setTab: (t: Tab) => void
  counts: { shots: number; marketing: number; flows: number }
}) {
  const TABS: { id: Tab; label: string; count: number | null }[] = [
    { id: "shots",     label: "App Pages",  count: counts.shots },
    { id: "marketing", label: "Marketing",  count: counts.marketing },
    { id: "flows",     label: "Flows",      count: counts.flows },
    { id: "elements",  label: "Elements",   count: null },
  ]

  return (
    <section
      id="browse"
      className="sticky top-14 z-30 bg-background/95 backdrop-blur-md border-b border-border"
    >
      <div className="max-w-[1320px] mx-auto px-6">
        {/* Content type tabs — underline style, horizontal scroll on mobile */}
        <div className="flex items-end gap-8 overflow-x-auto no-scrollbar -mx-6 px-6">
          {TABS.map((t) => {
            const active = tab === t.id
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`relative shrink-0 pb-3 text-sm font-medium transition-colors ${
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span className="flex items-center gap-2">
                  {t.label}
                  {t.count !== null && (
                    <span
                      className={`text-[10px] rounded-full px-1.5 py-0.5 border tabular-nums ${
                        active
                          ? "border-brand/30 bg-brand/10 text-foreground"
                          : "border-border bg-muted text-muted-foreground"
                      }`}
                    >
                      {t.count.toLocaleString()}
                    </span>
                  )}
                </span>
                {active && (
                  <span className="absolute left-0 right-0 -bottom-px h-0.5 bg-brand rounded-full" />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ================================================================== */
/* LAYER 3 — REFINEMENT BAR (Facet dropdowns + sort + result count)    */
/* ================================================================== */

/*
 * Why this exists:
 *
 * Mobbin's refinement row is "one dropdown per facet" lined up horizontally,
 * because each dropdown owns a single question and users can scan them
 * left-to-right. That pattern scales cleanly: adding more facets means adding
 * more dropdown buttons without crowding the viewport.
 *
 * Media type sits first because the prompt specifies it as an upfront decision.
 * Category comes next (contextual per tab — e.g. "Section" for Marketing,
 * "Flow type" for Flows). Industry only appears for Flows. Sort and the result
 * count anchor the right side so the eye always lands on "how many" before
 * "how is it ordered?".
 *
 * A single "Reset" affordance appears only when any facet is active — zero
 * chrome when the user hasn't touched anything yet.
 */

type FacetOption = {
  value: string
  label: string
  description?: string
  icon?: React.ComponentType<{ className?: string }>
}

function RefinementBar({
  tab,
  mediaTypeFilters,
  setMediaTypeFilters,
  categoryFilters,
  setCategoryFilters,
  categories,
  industryFilters,
  setIndustryFilters,
  componentFilters,
  setComponentFilters,
  sort,
  setSort,
  figmaOpenSortMenu,
  resultCount,
  activeFilterCount,
  onClear,
  onOpenMoreFilters,
}: {
  tab: Tab
  mediaTypeFilters: MediaType[]
  setMediaTypeFilters: (v: MediaType[]) => void
  categoryFilters: string[]
  setCategoryFilters: (v: string[]) => void
  categories: string[]
  industryFilters: string[]
  setIndustryFilters: (v: string[]) => void
  componentFilters: ElementTag[]
  setComponentFilters: (v: ElementTag[]) => void
  sort: Sort
  setSort: (s: Sort) => void
  figmaOpenSortMenu?: boolean
  resultCount: number
  activeFilterCount: number
  onClear: () => void
  onOpenMoreFilters: () => void
}) {
  /* ---------- Option lists ----------
   * "All"/"all" sentinels are gone — the empty array now represents "no filter".
   * Icons still live on each option for potential use inside the dropdown
   * descriptions, but the trigger itself no longer renders them. */
  const mediaOptions: FacetOption[] = [
    { value: "static",    label: MEDIA_META.static.label,    description: MEDIA_META.static.blurb },
    { value: "video",     label: MEDIA_META.video.label,     description: MEDIA_META.video.blurb },
    { value: "animation", label: MEDIA_META.animation.label, description: MEDIA_META.animation.blurb },
  ]

  const categoryOptions: FacetOption[] = categories.map((c) => ({
    value: c,
    label: c,
  }))

  const industries = ["Productivity", "Commerce", "Health", "SaaS", "Fintech", "Media"]
  const industryOptions: FacetOption[] = industries.map((i) => ({
    value: i,
    label: i,
  }))

  /* Components — each option maps to an ElementTag */
  const componentOptions: FacetOption[] = ELEMENT_LIST.map((e) => ({
    value: e,
    label: e,
  }))

  const sortOptions: FacetOption[] = [
    { value: "popular", label: "Popular" },
    { value: "newest",  label: "Newest" },
    { value: "liked",   label: "Most liked" },
  ]

  /* ---------- Facet labels (contextual by tab) ---------- */
  const categoryLabel =
    tab === "marketing" ? "Section" : tab === "flows" ? "Flow type" : "Category"

  return (
    /* relative + z-index keeps the section above the grid so dropdowns aren't
     * clipped. overflow-visible is critical — without it the horizontal scroll
     * container would hide the absolute-positioned popover panels. */
    <section className="relative z-20 bg-background border-b border-border">
      <div className="max-w-[1320px] mx-auto px-6 py-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {/* Media type — multi-select */}
        <FacetDropdown
          mode="multi"
          label="Media"
          options={mediaOptions}
          values={mediaTypeFilters}
          onChange={(v) => setMediaTypeFilters(v as MediaType[])}
        />

        {/* Industry — multi-select, shown before Category */}
        <FacetDropdown
          mode="multi"
          label="Industry"
          options={industryOptions}
          values={industryFilters}
          onChange={setIndustryFilters}
        />

        {/* Category (contextual per tab) */}
        {categoryOptions.length > 0 && (
          <FacetDropdown
            mode="multi"
            label={categoryLabel}
            options={categoryOptions}
            values={categoryFilters}
            onChange={setCategoryFilters}
          />
        )}

        {/* Components — multi-select filter */}
        <FacetDropdown
          mode="multi"
          label="Components"
          options={componentOptions}
          values={componentFilters}
          onChange={(v) => setComponentFilters(v as ElementTag[])}
        />

        {/* More filters — trigger the side drawer for advanced facets */}
        <button
          onClick={onOpenMoreFilters}
          className="shrink-0 inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-dashed border-border bg-background text-foreground text-xs font-medium hover:bg-muted hover:border-foreground/40 transition-colors"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          More filters
          {activeFilterCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-brand text-brand-foreground text-[10px] font-semibold tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Reset — only when any filter is active */}
        {activeFilterCount > 0 && (
          <button
            onClick={onClear}
            className="shrink-0 inline-flex items-center gap-1 h-8 px-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-3 h-3" />
            Reset
          </button>
        )}

        {/* Right cluster: results + sort */}
        <div className="ml-auto flex items-center gap-3 shrink-0">
          <span className="text-xs text-muted-foreground tabular-nums whitespace-nowrap hidden sm:inline">
            <span className="text-foreground font-medium">{resultCount.toLocaleString()}</span>{" "}
            {resultCount === 1 ? "result" : "results"}
          </span>
          {/* Sort — single-select (exclusive by nature) */}
          <FacetDropdown
            mode="single"
            label="Sort"
            options={sortOptions}
            value={sort}
            onChange={(v) => setSort(v as Sort)}
            align="right"
            initialOpen={!!figmaOpenSortMenu}
          />
        </div>
      </div>
    </section>
  )
}

/*
 * FacetDropdown — compact button + popover for a single facet.
 * Shared across media / category / industry / sort so all of them share
 * identical interactions, keyboard behaviour, and styling.
 */
/*
 * FacetDropdown — uses position:fixed for the panel so it escapes any
 * overflow:hidden / overflow-x:auto ancestor (the horizontal scroll bar in
 * RefinementBar). The button ref measures its own screen rect and we place
 * the panel directly below it at that fixed coordinate.
 */
/*
 * FacetDropdown — supports two modes:
 *   • single (default): classic radio-style select, auto-closes. Used for Sort.
 *   • multi: checkbox list. Clicks toggle the value without closing the panel.
 *
 * The trigger is intentionally minimal — just the facet name (e.g. "Media")
 * with a small count pill when any values are selected. We no longer show the
 * leading icon or the "All media" default value inline; that noise was
 * redundant once the selected values moved into the panel itself.
 */
type FacetDropdownProps =
  | {
      mode?: "single"
      label: string
      options: FacetOption[]
      value: string
      onChange: (v: string) => void
      align?: "left" | "right"
      initialOpen?: boolean
    }
  | {
      mode: "multi"
      label: string
      options: FacetOption[]
      values: string[]
      onChange: (next: string[]) => void
      align?: "left" | "right"
      initialOpen?: boolean
    }

function FacetDropdown(props: FacetDropdownProps) {
  const { label, options, align = "left" } = props
  const isMulti = props.mode === "multi"
  const initialOpen = "initialOpen" in props ? !!props.initialOpen : false

  const [open, setOpen] = useState(false)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const btnRef = useRef<HTMLButtonElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!initialOpen) return
    const id = window.requestAnimationFrame(() => {
      if (btnRef.current) setRect(btnRef.current.getBoundingClientRect())
      setOpen(true)
    })
    return () => window.cancelAnimationFrame(id)
  }, [initialOpen])

  /* Derive display state */
  const selectedValues: string[] = isMulti
    ? props.values
    : props.value
      ? [props.value]
      : []
  const activeCount = selectedValues.length
  const isActive = activeCount > 0

  /* In single-select mode the trigger shows the current value; in multi it
   * shows only the label with a count pill. The single-mode "label · value"
   * pattern is useful for Sort where the value is always meaningful and
   * short. */
  const singleValueLabel =
    !isMulti && props.value
      ? options.find((o) => o.value === props.value)?.label ?? props.value
      : null

  const openPanel = () => {
    if (btnRef.current) setRect(btnRef.current.getBoundingClientRect())
    setOpen((v) => !v)
  }

  /* Recalculate on scroll/resize so the fixed-position panel tracks the button */
  useEffect(() => {
    if (!open) return
    const update = () => {
      if (btnRef.current) setRect(btnRef.current.getBoundingClientRect())
    }
    window.addEventListener("scroll", update, true)
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update, true)
      window.removeEventListener("resize", update)
    }
  }, [open])

  /* Close on outside click / Escape */
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (
        panelRef.current && !panelRef.current.contains(e.target as Node) &&
        btnRef.current  && !btnRef.current.contains(e.target as Node)
      ) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", onClick)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onClick)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const panelStyle: React.CSSProperties = rect
    ? {
        position: "fixed",
        top: rect.bottom + 8,
        left: align === "right" ? undefined : rect.left,
        right: align === "right" ? window.innerWidth - rect.right : undefined,
        zIndex: 9999,
      }
    : { display: "none" }

  const handleItemClick = (optValue: string) => {
    if (isMulti) {
      const next = selectedValues.includes(optValue)
        ? selectedValues.filter((v) => v !== optValue)
        : [...selectedValues, optValue]
      props.onChange(next)
      /* Keep the panel open so users can select multiple values in sequence */
    } else {
      props.onChange(optValue)
      setOpen(false)
    }
  }

  const handleClear = () => {
    if (isMulti) props.onChange([])
  }

  return (
    <div className="relative shrink-0">
      <button
        ref={btnRef}
        onClick={openPanel}
        aria-haspopup={isMulti ? "listbox" : "menu"}
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-xs font-medium transition-colors ${
          isActive
            ? "bg-brand/10 text-brand border-brand/50"
            : "bg-background text-foreground border-border hover:bg-muted"
        }`}
      >
        <span>{label}</span>
        {/* Single-select: show the current value inline (used by Sort). */}
        {!isMulti && singleValueLabel && (
          <span className="opacity-70">· {singleValueLabel}</span>
        )}
        {/* Multi-select: show a count pill when anything is selected. */}
        {isMulti && activeCount > 0 && (
          <span className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-brand text-brand-foreground text-[10px] font-semibold tabular-nums">
            {activeCount}
          </span>
        )}
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && rect && (
        <div
          ref={panelRef}
          role={isMulti ? "group" : "listbox"}
          aria-label={label}
          style={panelStyle}
          className="w-[260px] rounded-xl bg-popover border border-border shadow-2xl shadow-foreground/10 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150"
        >
          <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {label}
            </p>
            {isMulti && activeCount > 0 && (
              <button
                onClick={handleClear}
                className="text-[11px] text-muted-foreground hover:text-foreground transition-colors"
              >
                Clear
              </button>
            )}
          </div>

          <ul className="flex flex-col py-1 max-h-[360px] overflow-y-auto">
            {options.map((opt) => {
              const selected = selectedValues.includes(opt.value)
              return (
                <li key={opt.value}>
                  <button
                    role={isMulti ? "checkbox" : "option"}
                    aria-checked={isMulti ? selected : undefined}
                    aria-selected={!isMulti ? selected : undefined}
                    onClick={() => handleItemClick(opt.value)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors text-left ${
                      selected ? "bg-muted/60 text-foreground" : "text-foreground hover:bg-muted/40"
                    }`}
                  >
                    {/* Checkbox (multi) or subtle dot (single) */}
                    {isMulti ? (
                      <span
                        className={`shrink-0 w-4 h-4 rounded border grid place-items-center transition-colors ${
                          selected
                            ? "bg-brand border-brand text-brand-foreground"
                            : "bg-background border-border"
                        }`}
                        aria-hidden
                      >
                        {selected && <Check className="w-3 h-3" strokeWidth={3.5} />}
                      </span>
                    ) : (
                      <span
                        className={`shrink-0 w-4 h-4 rounded-full border grid place-items-center ${
                          selected ? "border-brand" : "border-border"
                        }`}
                        aria-hidden
                      >
                        {selected && <span className="w-2 h-2 rounded-full bg-brand" />}
                      </span>
                    )}

                    <span className="flex-1 min-w-0">
                      <span className="block truncate">{opt.label}</span>
                      {opt.description && (
                        <span className="block text-[11px] text-muted-foreground truncate">
                          {opt.description}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

/* NOTE: the old SectionTabs / SortControl / FilterBar / FilterPopover were
 *       removed; PrimaryNavigation + RefinementBar above replace them.       */

/* --- removed-legacy-start --- */
function _LegacySectionTabs_unused({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "shots", label: "Shots", count: SHOTS.length },
    { id: "marketing", label: "Marketing Pages", count: MARKETING.length },
    { id: "flows", label: "Flows", count: FLOWS.length },
  ]
  return (
    <div id="gallery" className="flex items-end gap-6">
      {tabs.map((t) => {
        const active = tab === t.id
        return (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`relative pb-3 text-sm font-medium transition-colors ${
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <span className="flex items-center gap-2">
              {t.label}
              <span
                className={`text-[10px] rounded-full px-1.5 py-0.5 border ${
                  active
                    ? "border-brand/30 bg-brand/10 text-foreground"
                    : "border-border bg-muted text-muted-foreground"
                }`}
              >
                {t.count.toLocaleString()}
              </span>
            </span>
            {active && <span className="absolute left-0 right-0 -bottom-px h-0.5 bg-brand rounded-full" />}
          </button>
        )
      })}
    </div>
  )
}

function SortControl({ sort, setSort }: { sort: Sort; setSort: (s: Sort) => void }) {
  const items: { id: Sort; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "popular", label: "Popular", icon: TrendingUp },
    { id: "newest", label: "Newest", icon: Clock },
    { id: "liked", label: "Most liked", icon: ThumbsUp },
  ]
  return (
    <div className="flex items-center gap-1 bg-muted border border-border rounded-full p-0.5">
      {items.map((i) => {
        const Icon = i.icon
        const active = sort === i.id
        return (
          <button
            key={i.id}
            onClick={() => setSort(i.id)}
            className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full transition-colors ${
              active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {i.label}
          </button>
        )
      })}
    </div>
  )
}

/* ================================================================== */
/* FILTER BAR                                                          */
/* ================================================================== */

type FacetGroup = {
  key: string
  label: string
  value: string
  onChange: (v: string) => void
  options: string[]
  icons: Record<string, React.ComponentType<{ className?: string }>>
  counts?: Record<string, number>
}

/*
 * FilterBar — scale-proof, inspired by Linear / Vercel Templates / Raycast.
 * Layout rules:
 *   1. Single "Filters" button opens a grouped, searchable popover with ALL facet options.
 *      → any number of facets/options, bounded width, single entry point.
 *   2. Only ACTIVE filters render as removable pills — bounded regardless of total options.
 *   3. Quick-access chip row shows top N options of the PRIMARY facet (category) for one-click filtering.
 *      Overflow collapses behind a "More" button that opens the popover.
 */
function FilterBar({
  facets,
  activeCount,
  onClear,
  quickFacetKey = "category",
  quickLimit = 6,
}: {
  facets: FacetGroup[]
  activeCount: number
  onClear: () => void
  quickFacetKey?: string
  quickLimit?: number
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const popoverRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  /* Close popover on outside click or Escape */
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", onClick)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onClick)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const quickFacet = facets.find((f) => f.key === quickFacetKey) ?? facets[0]
  const activeFacets = facets.filter((f) => f.value !== "All" && f.value !== "all")
  const hasActive = activeCount > 0

  return (
    <div className="sticky top-16 z-30 bg-background/85 backdrop-blur-md border-b border-border">
      <div className="max-w-[1320px] mx-auto px-6 py-3 flex flex-col gap-3">
        {/* Top row: Filters trigger + active pills + clear */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative shrink-0">
            <button
              ref={triggerRef}
              onClick={() => setOpen((v) => !v)}
              aria-haspopup="dialog"
              aria-expanded={open}
              className={`inline-flex items-center gap-2 h-9 px-3 rounded-full border text-sm font-medium transition-colors ${
                open || hasActive
                  ? "bg-foreground text-background border-foreground"
                  : "bg-background text-foreground border-border hover:bg-muted"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {hasActive && (
                <span
                  className={`inline-flex items-center justify-center min-w-[20px] h-5 rounded-full text-[11px] font-semibold ${
                    open || hasActive ? "bg-background/20 text-background" : "bg-muted text-foreground"
                  }`}
                >
                  {activeCount}
                </span>
              )}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>

            {open && (
              <FilterPopover
                ref={popoverRef}
                facets={facets}
                query={query}
                setQuery={setQuery}
                onClose={() => {
                  setOpen(false)
                  setQuery("")
                }}
                onClear={onClear}
              />
            )}
          </div>

          {/* Active filter pills */}
          {activeFacets.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap min-w-0">
              {activeFacets.map((f) => {
                const Icon = f.icons[f.value] ?? LayoutGrid
                return (
                  <span
                    key={f.key}
                    className="inline-flex items-center gap-1.5 h-8 pl-2.5 pr-1 rounded-full bg-muted border border-border text-xs text-foreground"
                  >
                    <Icon className="w-3 h-3 text-muted-foreground" />
                    <span className="text-muted-foreground">{f.label}:</span>
                    <span className="font-medium">{f.value}</span>
                    <button
                      onClick={() => f.onChange("All")}
                      aria-label={`Remove ${f.label} filter`}
                      className="w-5 h-5 grid place-items-center rounded-full hover:bg-background text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )
              })}
            </div>
          )}

          {hasActive && (
            <button
              onClick={onClear}
              className="ml-auto shrink-0 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Clear all
            </button>
          )}
        </div>

        {/* Quick-access chips for the primary facet (scale-safe with "More" overflow) */}
        {quickFacet && quickFacet.options.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1">
            {quickFacet.options.slice(0, quickLimit).map((opt) => {
              const Icon = quickFacet.icons[opt] ?? LayoutGrid
              const active = quickFacet.value === opt
              return (
                <button
                  key={opt}
                  onClick={() => quickFacet.onChange(opt)}
                  className={`inline-flex items-center gap-1.5 shrink-0 h-7 px-2.5 rounded-full text-xs transition-colors ${
                    active
                      ? "bg-foreground text-background"
                      : "bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {opt}
                </button>
              )
            })}
            {quickFacet.options.length > quickLimit && (
              <button
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-1 shrink-0 h-7 px-2.5 rounded-full text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <Plus className="w-3 h-3" />
                {quickFacet.options.length - quickLimit} more
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

/* Grouped, searchable popover that scales to any number of facets / options. */
const FilterPopover = (() => {
  const Inner = (
    {
      facets,
      query,
      setQuery,
      onClose,
      onClear,
    }: {
      facets: FacetGroup[]
      query: string
      setQuery: (q: string) => void
      onClose: () => void
      onClear: () => void
    },
    ref: React.ForwardedRef<HTMLDivElement>,
  ) => {
    const q = query.trim().toLowerCase()
    const filteredFacets = facets
      .map((f) => ({
        ...f,
        options: f.options.filter((o) => !q || o.toLowerCase().includes(q)),
      }))
      .filter((f) => f.options.length > 0)

    const hasActive = facets.some((f) => f.value !== "All" && f.value !== "all")

    return (
      <div
        ref={ref}
        role="dialog"
        aria-label="Filters"
        className="absolute top-full left-0 mt-2 w-[360px] max-w-[calc(100vw-3rem)] rounded-xl bg-popover border border-border shadow-2xl shadow-foreground/10 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150"
      >
        {/* Search */}
        <div className="flex items-center gap-2 px-3 h-11 border-b border-border">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search filters…"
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

        {/* Groups */}
        <div className="max-h-[420px] overflow-y-auto">
          {filteredFacets.length === 0 && (
            <div className="px-4 py-6 text-center text-sm text-muted-foreground">No filters match &quot;{query}&quot;</div>
          )}
          {filteredFacets.map((facet) => (
            <div key={facet.key} className="py-2">
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {facet.label}
              </p>
              <ul className="flex flex-col">
                {facet.options.map((opt) => {
                  const Icon = facet.icons[opt] ?? LayoutGrid
                  const selected = facet.value === opt
                  const count = facet.counts?.[opt]
                  return (
                    <li key={opt}>
                      <button
                        onClick={() => facet.onChange(opt)}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-sm transition-colors ${
                          selected ? "bg-muted text-foreground" : "text-foreground hover:bg-muted/60"
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded border grid place-items-center shrink-0 transition-colors ${
                            selected ? "bg-brand border-brand" : "border-border bg-background"
                          }`}
                          aria-hidden
                        >
                          {selected && <Check className="w-3 h-3 text-brand-foreground" strokeWidth={3} />}
                        </span>
                        <Icon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <span className="flex-1 text-left truncate">{opt}</span>
                        {typeof count === "number" && (
                          <span className="text-[11px] text-muted-foreground tabular-nums">{count}</span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-3 h-11 border-t border-border bg-muted/30">
          <button
            onClick={onClear}
            disabled={!hasActive}
            className="text-xs font-medium text-muted-foreground hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Reset
          </button>
          <button
            onClick={onClose}
            className="text-xs font-medium text-foreground hover:opacity-80 transition-opacity"
          >
            Done
          </button>
        </div>
      </div>
    )
  }

  return React.forwardRef(Inner)
})()

/* ================================================================== */
/* SHOTS GRID                                                          */
/* ================================================================== */

function ShotsGrid({
  shots,
  bookmarks,
  likes,
  onBookmark,
  onLike,
  onReset,
}: {
  shots: Shot[]
  bookmarks: Set<string>
  likes: Set<string>
  onBookmark: (id: string) => void
  onLike: (id: string) => void
  onReset: () => void
}) {
  if (shots.length === 0) return <EmptyState onReset={onReset} />
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
      {shots.map((shot) => (
        <ShotCard
          key={shot.id}
          shot={shot}
          bookmarked={bookmarks.has(shot.id)}
          liked={likes.has(shot.id)}
          onBookmark={() => onBookmark(shot.id)}
          onLike={() => onLike(shot.id)}
        />
      ))}
    </div>
  )
}

function ShotCard({
  shot,
  bookmarked,
  liked,
  onBookmark,
  onLike,
}: {
  shot: Shot
  bookmarked: boolean
  liked: boolean
  onBookmark: () => void
  onLike: () => void
}) {
  const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`)
  const isIOS = shot.platform === "ios"

  return (
    <article className="group relative rounded-2xl bg-card border border-border hover:border-foreground/20 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-foreground/5">
      {/* Thumb — ratio varies by platform */}
      <div
        className={`relative overflow-hidden ${
          isIOS
            ? "aspect-[3/4] bg-surface-muted flex items-center justify-center p-6"
            : "aspect-[4/3] bg-muted"
        }`}
      >
        {isIOS ? (
          // Phone-framed portrait
              <div className="relative h-full aspect-[9/19.5] rounded-[2rem] bg-neutral-900 p-1.5 shadow-lg">
            <div className="relative h-full rounded-[1.7rem] overflow-hidden bg-background">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={shot.thumb || "/placeholder.svg"}
                alt={`${shot.title} — ${shot.subtitle}`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              {/* notch */}
                <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-14 h-4 rounded-full bg-neutral-900" />
            </div>
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={shot.thumb || "/placeholder.svg"}
            alt={`${shot.title} — ${shot.subtitle}`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}

        {/* Hover gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

        {/* Tags */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-wider bg-background/85 backdrop-blur border border-border text-foreground rounded-full px-2 py-1">
            {shot.category}
          </span>
          <span className="text-[10px] uppercase tracking-wider bg-background/85 backdrop-blur border border-border text-muted-foreground rounded-full px-2 py-1">
            {isIOS ? "iOS" : "Web"}
          </span>
        </div>

        {/* Bookmark */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.preventDefault()
              onBookmark()
            }}
            aria-label={bookmarked ? "Remove bookmark" : "Bookmark"}
            className={`w-8 h-8 grid place-items-center rounded-full backdrop-blur border transition-colors ${
              bookmarked
                ? "bg-brand text-brand-foreground border-brand"
                : "bg-background/85 text-foreground border-border hover:bg-background"
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? "fill-current" : ""}`} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex items-center gap-3">
        <div className="w-9 h-9 shrink-0 rounded-lg bg-brand grid place-items-center text-brand-foreground font-semibold text-sm">
          {shot.title[0]}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground truncate">{shot.title}</h3>
            <span className="text-[11px] text-muted-foreground shrink-0">
              by <span className="text-foreground">{shot.author}</span>
            </span>
          </div>
          <p className="text-xs text-muted-foreground truncate mt-0.5">{shot.subtitle}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="px-4 pb-4 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" />
            {fmt(shot.views)}
          </span>
          <button
            onClick={onLike}
            className={`inline-flex items-center gap-1 transition-colors ${
              liked ? "text-rose-500" : "hover:text-foreground"
            }`}
            aria-pressed={liked}
          >
            <Heart className={`w-3.5 h-3.5 ${liked ? "fill-current" : ""}`} />
            {fmt(shot.likes + (liked ? 1 : 0))}
          </button>
        </div>
        <span className="inline-flex items-center gap-1 group-hover:text-foreground transition-colors">
          Open
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </article>
  )
}

/* ================================================================== */
/* MARKETING GRID                                                      */
/* ================================================================== */

function MarketingGrid({
  pages,
  bookmarks,
  onBookmark,
  onReset,
}: {
  pages: MarketingPage[]
  bookmarks: Set<string>
  onBookmark: (id: string) => void
  onReset: () => void
}) {
  if (pages.length === 0) return <EmptyState onReset={onReset} />
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {pages.map((p) => (
        <MarketingCard key={p.id} page={p} bookmarked={bookmarks.has(p.id)} onBookmark={() => onBookmark(p.id)} />
      ))}
    </div>
  )
}

function MarketingCard({
  page,
  bookmarked,
  onBookmark,
}: {
  page: MarketingPage
  bookmarked: boolean
  onBookmark: () => void
}) {
  const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`)
  return (
    <article className="group relative rounded-2xl bg-card border border-border hover:border-foreground/20 overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-foreground/5">
      {/* Header row */}
      <div className="flex items-center justify-between gap-3 p-4 border-b border-border">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 shrink-0 rounded-lg bg-foreground text-background grid place-items-center font-semibold text-sm">
            {page.title[0]}
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-foreground truncate">{page.title}</h3>
            <p className="text-xs text-muted-foreground truncate">{page.site} · by {page.author}</p>
          </div>
        </div>
        <button
          onClick={onBookmark}
          aria-label={bookmarked ? "Remove bookmark" : "Bookmark"}
          className={`w-8 h-8 grid place-items-center rounded-full border transition-colors shrink-0 ${
            bookmarked
              ? "bg-brand text-brand-foreground border-brand"
              : "bg-background text-foreground border-border hover:bg-muted"
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? "fill-current" : ""}`} />
        </button>
      </div>

      {/* Wide thumb */}
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={page.thumb || "/placeholder.svg"}
          alt={page.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
      </div>

      {/* Sections + stats */}
      <div className="p-4 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex flex-wrap items-center gap-1.5">
          {page.sections.map((s) => {
            const Icon = CATEGORY_ICON[s] ?? LayoutGrid
            return (
              <span
                key={s}
                className="inline-flex items-center gap-1 text-[11px] bg-muted text-foreground border border-border rounded-full px-2 py-1"
              >
                <Icon className="w-3 h-3" />
                {s}
              </span>
            )
          })}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" />
            {fmt(page.views)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Heart className="w-3.5 h-3.5" />
            {fmt(page.likes)}
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 group-hover:text-foreground transition-colors" />
        </div>
      </div>
    </article>
  )
}

/* ================================================================== */
/* FLOWS — INDUSTRY BAR                                                */
/* ================================================================== */

const INDUSTRY_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  All: LayoutGrid,
  Productivity: Zap,
  Commerce: ShoppingBag,
  Health: Activity,
  Fintech: CreditCard,
  SaaS: Building2,
}

/* ================================================================== */
/* FLOWS GRID                                                          */
/* ================================================================== */

function FlowsGrid({
  flows,
  bookmarks,
  onBookmark,
  onOpen,
  onReset,
}: {
  flows: Flow[]
  bookmarks: Set<string>
  onBookmark: (id: string) => void
  onOpen: (flow: Flow) => void
  onReset: () => void
}) {
  if (flows.length === 0) return <EmptyState onReset={onReset} />
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
      {flows.map((f) => (
        <FlowCard
          key={f.id}
          flow={f}
          bookmarked={bookmarks.has(f.id)}
          onBookmark={() => onBookmark(f.id)}
          onOpen={() => onOpen(f)}
        />
      ))}
    </div>
  )
}

function FlowCard({
  flow,
  bookmarked,
  onBookmark,
  onOpen,
}: {
  flow: Flow
  bookmarked: boolean
  onBookmark: () => void
  onOpen: () => void
}) {
  const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`)
  const [hovered, setHovered] = useState(false)
  const [activeStep, setActiveStep] = useState(0)

  /* Auto-advance step on hover, like Mobbin */
  useEffect(() => {
    if (!hovered) {
      setActiveStep(0)
      return
    }
    const id = window.setInterval(() => {
      setActiveStep((s) => (s + 1) % flow.screens.length)
    }, 1200)
    return () => window.clearInterval(id)
  }, [hovered, flow.screens.length])

  const visible = flow.screens.slice(0, 4)
  const overflow = flow.screens.length - visible.length
  const isIOS = flow.platform === "ios"
  const PlatformIcon = isIOS ? Smartphone : Monitor

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative rounded-2xl bg-card border border-border hover:border-foreground/30 overflow-hidden transition-all hover:shadow-xl hover:shadow-foreground/5 flex flex-col"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 shrink-0 rounded-xl ${flow.appColor} grid place-items-center text-white font-semibold text-sm shadow-sm`}
          >
            {flow.app.charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground truncate">{flow.app}</span>
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground bg-muted border border-border rounded-full px-2 py-0.5">
                <PlatformIcon className="w-3 h-3" />
                {isIOS ? "iOS" : "Web"}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-muted-foreground">
              <span className="truncate">{flow.industry}</span>
              <span className="opacity-40">·</span>
              <span className="truncate">{flow.updatedAt}</span>
            </div>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onBookmark()
          }}
          aria-label={bookmarked ? "Remove bookmark" : "Bookmark"}
          className={`w-8 h-8 grid place-items-center rounded-full border transition-colors shrink-0 ${
            bookmarked
              ? "bg-brand text-brand-foreground border-brand"
              : "bg-background text-foreground border-border hover:bg-muted"
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? "fill-current" : ""}`} />
        </button>
      </div>

      {/* Title row */}
      <div className="px-4 pb-3">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="text-[15px] font-semibold text-foreground truncate">{flow.title}</h3>
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-brand bg-brand/10 border border-brand/20 rounded-full px-2 py-0.5">
            {flow.category}
          </span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{flow.description}</p>
      </div>

      {/* Screen strip — platform-aware */}
      <button
        onClick={onOpen}
        aria-label={`Study ${flow.title}`}
        className={`relative block text-left w-full px-4 py-5 ${
          isIOS ? "bg-gradient-to-b from-muted/50 to-muted" : "bg-muted/50"
        } border-y border-border`}
      >
        <div className="flex items-end gap-2">
          {visible.map((screen, i) => {
            const isActive = hovered && i === activeStep
            return (
              <div key={i} className="flex items-end gap-2 min-w-0 flex-1">
                <div className="flex flex-col items-center gap-2 flex-1 min-w-0">
                  <div
                    className={`relative w-full overflow-hidden border bg-background shrink-0 transition-all duration-300 ${
                      isIOS ? "aspect-[9/19.5] rounded-[14px]" : "aspect-[4/3] rounded-lg"
                    } ${
                      isActive
                        ? "border-foreground/40 shadow-lg shadow-foreground/10 scale-[1.02]"
                        : "border-border"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={screen.src || "/placeholder.svg"}
                      alt={`${flow.app} — ${screen.label}`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-1.5 left-1.5 text-[9px] font-mono font-semibold bg-foreground text-background rounded-full w-4 h-4 grid place-items-center">
                      {i + 1}
                    </span>
                  </div>
                  <span className="text-[10px] font-medium text-muted-foreground truncate max-w-full px-1">
                    {screen.label}
                  </span>
                </div>
                {i < visible.length - 1 && (
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/60 shrink-0 mb-7" />
                )}
              </div>
            )
          })}
          {overflow > 0 && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/60 shrink-0 mb-7" />
              <div className="flex flex-col items-center gap-2 shrink-0">
                <div
                  className={`relative grid place-items-center border border-border bg-background text-muted-foreground text-[11px] font-semibold ${
                    isIOS ? "aspect-[9/19.5] rounded-[14px] w-16" : "aspect-[4/3] rounded-lg w-20"
                  }`}
                >
                  +{overflow}
                </div>
                <span className="text-[10px] font-medium text-muted-foreground">more</span>
              </div>
            </>
          )}
        </div>

        {/* Play overlay on hover */}
        <div
          className={`absolute inset-0 grid place-items-center transition-opacity duration-200 ${
            hovered ? "opacity-100" : "opacity-0"
          } pointer-events-none`}
        >
          <div className="flex items-center gap-2 bg-foreground text-background text-xs font-medium px-3 py-1.5 rounded-full shadow-lg">
            <Play className="w-3 h-3 fill-current" />
            Study flow
          </div>
        </div>
      </button>

      {/* Meta strip: steps / duration / complexity */}
      <div className="px-4 py-3 flex items-center justify-between gap-3 text-xs border-t border-border bg-card">
        <div className="flex items-center gap-3 text-muted-foreground min-w-0 flex-wrap">
          <span className="inline-flex items-center gap-1">
            <LayoutGrid className="w-3.5 h-3.5" />
            {flow.screens.length} steps
          </span>
          <span className="opacity-40">·</span>
          <span className="inline-flex items-center gap-1">
            <Timer className="w-3.5 h-3.5" />
            {flow.duration}
          </span>
          <span className="opacity-40">·</span>
          <ComplexityPill level={flow.complexity} />
        </div>
        <div className="flex items-center gap-3 text-muted-foreground shrink-0">
          <span className="inline-flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" />
            {fmt(flow.views)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Heart className="w-3.5 h-3.5" />
            {fmt(flow.likes)}
          </span>
        </div>
      </div>
    </article>
  )
}

function ComplexityPill({ level }: { level: Flow["complexity"] }) {
  const map = {
    Simple: { label: "Simple", dots: 1, tone: "text-emerald-600 dark:text-emerald-400" },
    Medium: { label: "Medium", dots: 2, tone: "text-amber-600 dark:text-amber-400" },
    Complex: { label: "Complex", dots: 3, tone: "text-rose-600 dark:text-rose-400" },
  }
  const cfg = map[level]
  return (
    <span className={`inline-flex items-center gap-1 ${cfg.tone}`}>
      <span className="flex items-center gap-0.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`w-1 h-1 rounded-full ${i < cfg.dots ? "bg-current" : "bg-muted-foreground/30"}`}
          />
        ))}
      </span>
      <span>{cfg.label}</span>
    </span>
  )
}

/* ================================================================== */
/* FLOW DETAIL MODAL — "Study flow" deep-dive                          */
/* ================================================================== */

function FlowDetailModal({
  flow,
  bookmarked,
  onBookmark,
  onClose,
  related,
  onOpenRelated,
}: {
  flow: Flow
  bookmarked: boolean
  onBookmark: () => void
  onClose: () => void
  related: Flow[]
  onOpenRelated: (flow: Flow) => void
}) {
  const [index, setIndex] = useState(0)
  const [copied, setCopied] = useState(false)
  const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`)
  const isIOS = flow.platform === "ios"
  const PlatformIcon = isIOS ? Smartphone : Monitor

  /* Reset index when flow changes */
  useEffect(() => {
    setIndex(0)
  }, [flow.id])

  /* Keyboard navigation */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowRight") setIndex((i) => Math.min(flow.screens.length - 1, i + 1))
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1))
    }
    window.addEventListener("keydown", onKey)
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = originalOverflow
    }
  }, [flow.screens.length, onClose])

  const handleCopyLink = () => {
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1400)
  }

  const active = flow.screens[index]

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-md grid place-items-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-6xl max-h-[92vh] bg-background border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <header className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 shrink-0 rounded-xl ${flow.appColor} grid place-items-center text-white font-semibold text-sm`}
            >
              {flow.app.charAt(0)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-semibold text-foreground truncate">{flow.title}</h2>
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground bg-muted border border-border rounded-full px-2 py-0.5">
                  <PlatformIcon className="w-3 h-3" />
                  {isIOS ? "iOS" : "Web"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground truncate">
                {flow.app} · {flow.industry} · {flow.category}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleCopyLink}
              className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-border text-xs font-medium text-foreground hover:bg-muted transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Link2 className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy link"}
            </button>
            <button
              onClick={onBookmark}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium border transition-colors ${
                bookmarked
                  ? "bg-brand text-brand-foreground border-brand"
                  : "bg-background text-foreground border-border hover:bg-muted"
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? "fill-current" : ""}`} />
              {bookmarked ? "Saved" : "Save"}
            </button>
            <button
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 grid place-items-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Body: viewer + sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] flex-1 min-h-0">
          {/* Viewer */}
          <div className="relative bg-muted/40 border-b lg:border-b-0 lg:border-r border-border flex flex-col min-h-0">
            {/* Step chip */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-2 bg-foreground text-background text-xs font-medium px-3 py-1.5 rounded-full shadow-lg">
              <span className="font-mono">
                {index + 1} / {flow.screens.length}
              </span>
              <span className="opacity-50">·</span>
              <span>{active.label}</span>
            </div>

            {/* Nav arrows */}
            <button
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index === 0}
              aria-label="Previous screen"
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 grid place-items-center rounded-full bg-background/90 backdrop-blur border border-border text-foreground shadow-md hover:bg-background disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIndex((i) => Math.min(flow.screens.length - 1, i + 1))}
              disabled={index === flow.screens.length - 1}
              aria-label="Next screen"
              className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 grid place-items-center rounded-full bg-background/90 backdrop-blur border border-border text-foreground shadow-md hover:bg-background disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Hero screen */}
            <div className="flex-1 min-h-0 grid place-items-center p-8 overflow-auto">
              <div
                className={`relative overflow-hidden border border-border bg-background shadow-xl ${
                  isIOS ? "rounded-[28px] w-[260px] aspect-[9/19.5]" : "rounded-xl max-w-full max-h-full aspect-[4/3] w-full"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={active.src || "/placeholder.svg"}
                  alt={`${flow.app} — ${active.label}`}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Thumbnail rail */}
            <div className="border-t border-border bg-background/60 backdrop-blur px-4 py-3">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {flow.screens.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => setIndex(i)}
                    aria-label={`Go to step ${i + 1}: ${s.label}`}
                    className={`relative shrink-0 overflow-hidden border transition-all ${
                      isIOS ? "w-10 aspect-[9/19.5] rounded-[8px]" : "w-20 aspect-[4/3] rounded-md"
                    } ${i === index ? "border-foreground shadow-md" : "border-border opacity-60 hover:opacity-100"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.src || "/placeholder.svg"} alt="" className="w-full h-full object-cover" />
                    <span className="absolute top-1 left-1 text-[8px] font-mono font-semibold bg-foreground text-background rounded-full w-3.5 h-3.5 grid place-items-center">
                      {i + 1}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="p-5 overflow-y-auto bg-background">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-1.5">
                About this flow
              </p>
              <p className="text-sm text-foreground leading-relaxed">{flow.description}</p>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-3">
              <Stat label="Steps" value={`${flow.screens.length}`} />
              <Stat label="Duration" value={flow.duration} />
              <Stat label="Complexity" value={flow.complexity} />
              <Stat label="Saves" value={fmt(flow.likes)} />
            </dl>

            <div className="mt-5 pt-5 border-t border-border">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-2">Step guide</p>
              <ol className="flex flex-col gap-1">
                {flow.screens.map((s, i) => (
                  <li key={i}>
                    <button
                      onClick={() => setIndex(i)}
                      className={`w-full flex items-center gap-3 text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        i === index ? "bg-muted text-foreground" : "hover:bg-muted/70 text-muted-foreground"
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full text-[10px] font-mono font-semibold grid place-items-center shrink-0 ${
                          i === index ? "bg-foreground text-background" : "bg-muted-foreground/20 text-muted-foreground"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span className="truncate">{s.label}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-5 pt-5 border-t border-border flex items-center gap-2 text-xs text-muted-foreground">
              <div className="w-6 h-6 rounded-full bg-brand/20 text-brand grid place-items-center text-[10px] font-semibold">
                {flow.author.charAt(0)}
              </div>
              Submitted by <span className="text-foreground font-medium">{flow.author}</span>
              <span className="opacity-40">·</span>
              <span>{flow.updatedAt}</span>
            </div>

            {related.length > 0 && (
              <div className="mt-5 pt-5 border-t border-border">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-2">
                  Related flows
                </p>
                <div className="flex flex-col gap-2">
                  {related.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => onOpenRelated(r)}
                      className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-muted transition-colors text-left"
                    >
                      <div
                        className={`w-8 h-8 shrink-0 rounded-lg ${r.appColor} grid place-items-center text-white text-xs font-semibold`}
                      >
                        {r.app.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-foreground truncate">{r.title}</p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {r.app} · {r.screens.length} steps
                        </p>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* Footer keyboard hints */}
        <footer className="hidden md:flex items-center justify-between px-5 py-2.5 border-t border-border text-[11px] text-muted-foreground bg-muted/30">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="bg-background border border-border rounded px-1.5 py-0.5 font-mono text-[10px]">←</kbd>
              <kbd className="bg-background border border-border rounded px-1.5 py-0.5 font-mono text-[10px]">→</kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="bg-background border border-border rounded px-1.5 py-0.5 font-mono text-[10px]">Esc</kbd>
              Close
            </span>
          </div>
          <span>
            Step <span className="text-foreground font-medium">{index + 1}</span> of {flow.screens.length}
          </span>
        </footer>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-muted/50 border border-border rounded-lg px-3 py-2">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{label}</p>
      <p className="text-sm font-semibold text-foreground mt-0.5">{value}</p>
    </div>
  )
}

/* ================================================================== */
/* EMPTY STATE                                                         */
/* ================================================================== */

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="border border-dashed border-border rounded-2xl py-20 px-6 text-center">
      <div className="w-12 h-12 rounded-full bg-muted border border-border grid place-items-center mx-auto mb-4">
        <Search className="w-5 h-5 text-muted-foreground" />
      </div>
      <p className="text-foreground font-medium">Nothing matches those filters</p>
      <p className="text-sm text-muted-foreground mt-1">Try clearing filters or exploring another category.</p>
      <button
        onClick={onReset}
        className="mt-5 inline-flex items-center gap-2 text-xs text-background bg-foreground hover:bg-foreground/90 rounded-full px-4 py-2"
      >
        Reset filters
      </button>
    </div>
  )
}

/* ================================================================== */
/* COMMAND PALETTE (��K) — see ./command-palette.tsx                     */
/* ================================================================== */

/* The full CommandPalette implementation now lives in
 * ./command-palette.tsx. See top-of-file import. */
