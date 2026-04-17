"use client"

/*
 * FiltersDrawer
 * -----------------------------------------------------------------
 * A right-side slide-in panel exposing every filter available for the
 * current tab, grouped by concern. Layout inspired by the reference
 * screenshot provided by the user:
 *
 *   +----------------------------------------------------+
 *   | [search box ......................]  [Reset All]  |
 *   +--------------------+-------------------------------+
 *   | > BASIC            |  Group title                  |
 *   | > METRICS          |  Group description            |
 *   | v PAYWALL          |                               |
 *   |   • Paywall Type   |  [x] Option A                 |
 *   |   • Paywall Feat.  |  [ ] Option B                 |
 *   |                    |  ...                          |
 *   +--------------------+-------------------------------+
 *                        |  See N apps  ( primary )      |
 *                        +-------------------------------+
 *
 * The left column is a list of collapsible categories. Clicking a leaf
 * node swaps the right pane's content. Most facets are multi-select
 * checkbox groups (empty = no filter). Platform remains single-select
 * because Web and iOS are mutually exclusive surfaces.
 *
 * Styling uses the project's own tokens — we do NOT replicate the
 * reference colors. Dashed lines, dot indicators and the rounded pill
 * search match our existing gallery theme.
 */

import { useEffect, useMemo, useState } from "react"
import {
  Building2,
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  RotateCcw,
  Search,
  Shapes,
  Smartphone,
  Sparkles,
  X,
  Check,
} from "lucide-react"
import {
  ELEMENT_LIST,
  ELEMENT_META,
  MEDIA_META,
  type ElementTag,
  type MediaType,
  type Platform as BasePlatform,
} from "@/lib/inspiration-data"

/* Drawer accepts the same widened platform union used in the parent
 * (gallery-home.tsx) so it can be wired directly without casting. */
type Platform = BasePlatform | "all"

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type Tab = "shots" | "marketing" | "flows" | "elements"

type Props = {
  open: boolean
  onClose: () => void
  tab: Tab

  platform: Platform
  setPlatform: (p: Platform) => void

  mediaTypeFilters: MediaType[]
  setMediaTypeFilters: (v: MediaType[]) => void

  categoryFilters: string[]
  setCategoryFilters: (v: string[]) => void
  categories: string[]

  industryFilters: string[]
  setIndustryFilters: (v: string[]) => void

  componentFilters: ElementTag[]
  setComponentFilters: (v: ElementTag[]) => void

  resultCount: number
  onReset: () => void
}

type GroupId = "basics" | "category" | "industry" | "components"

type Leaf = {
  id: string
  label: string
  /** Dot indicator shown when any filter is active inside this leaf. */
  hasActive?: boolean
}

type Group = {
  id: GroupId
  label: string
  icon: React.ComponentType<{ className?: string }>
  leaves: Leaf[]
}

const INDUSTRY_OPTIONS = ["Productivity", "Commerce", "Health", "SaaS", "Fintech", "Media"]

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function FiltersDrawer(props: Props) {
  const {
    open,
    onClose,
    tab,
    platform,
    setPlatform,
    mediaTypeFilters,
    setMediaTypeFilters,
    categoryFilters,
    setCategoryFilters,
    categories,
    industryFilters,
    setIndustryFilters,
    componentFilters,
    setComponentFilters,
    resultCount,
    onReset,
  } = props

  const [query, setQuery] = useState("")
  const [activeGroup, setActiveGroup] = useState<GroupId>("basics")
  const [expanded, setExpanded] = useState<Set<GroupId>>(
    new Set<GroupId>(["basics", "components"]),
  )

  /* Lock body scroll & handle Escape */
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener("keydown", onKey)
    }
  }, [open, onClose])

  /* ---------- Sidebar structure (declarative) ---------- */

  const groups: Group[] = useMemo(
    () => [
      {
        id: "basics",
        label: "Basics",
        icon: Sparkles,
        leaves: [
          { id: "platform", label: "Platform",   hasActive: platform !== "web" },
          { id: "media",    label: "Media type", hasActive: mediaTypeFilters.length > 0 },
        ],
      },
      {
        id: "category",
        label: tab === "marketing" ? "Page section" : tab === "flows" ? "Flow type" : "Category",
        icon: LayoutGrid,
        leaves: [{ id: "category", label: "Values", hasActive: categoryFilters.length > 0 }],
      },
      {
        id: "industry",
        label: "Industry",
        icon: Building2,
        leaves: [{ id: "industry", label: "Values", hasActive: industryFilters.length > 0 }],
      },
      {
        id: "components",
        label: "Components",
        icon: Shapes,
        leaves: [{ id: "components", label: "UI elements", hasActive: componentFilters.length > 0 }],
      },
    ],
    [
      tab,
      platform,
      mediaTypeFilters,
      categoryFilters,
      industryFilters,
      componentFilters,
    ],
  )

  const filteredGroups = useMemo(() => {
    if (!query.trim()) return groups
    const q = query.trim().toLowerCase()
    return groups.filter(
      (g) =>
        g.label.toLowerCase().includes(q) ||
        g.leaves.some((l) => l.label.toLowerCase().includes(q)),
    )
  }, [groups, query])

  const toggleGroup = (id: GroupId) => {
    setExpanded((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    setActiveGroup(id)
  }

  /* ---------- Right pane renderers (one per group) ---------- */

  const renderRightPane = () => {
    switch (activeGroup) {
      case "basics":
        return (
          <div className="flex flex-col gap-8">
            {/* Platform — exclusive (single-select) */}
            <RadioGroup
              title="Platform"
              description="Select the device surface to browse."
              value={platform}
              options={[
                { value: "web", label: "Web", icon: LayoutGrid },
                { value: "ios", label: "iOS", icon: Smartphone },
              ]}
              onChange={(v) => setPlatform(v as Platform)}
            />

            {/* Media type — multi-select checkboxes */}
            <CheckboxGroup
              title="Media type"
              description="Filter by how the submission was captured. Pick any combination."
              values={mediaTypeFilters}
              options={[
                { value: "static",    label: MEDIA_META.static.label,    hint: MEDIA_META.static.blurb },
                { value: "video",     label: MEDIA_META.video.label,     hint: MEDIA_META.video.blurb },
                { value: "animation", label: MEDIA_META.animation.label, hint: MEDIA_META.animation.blurb },
              ]}
              onChange={(v) => setMediaTypeFilters(v as MediaType[])}
            />
          </div>
        )

      case "category":
        return (
          <CheckboxGroup
            title={tab === "marketing" ? "Page section" : tab === "flows" ? "Flow type" : "Category"}
            description="Narrow by the kind of screen or section. Leave all empty to browse everything."
            values={categoryFilters}
            options={categories.map((c) => ({ value: c, label: c }))}
            onChange={setCategoryFilters}
          />
        )

      case "industry":
        return (
          <CheckboxGroup
            title="Industry"
            description="Pick one or more industries to surface matching apps & flows."
            values={industryFilters}
            options={INDUSTRY_OPTIONS.map((i) => ({ value: i, label: i }))}
            onChange={setIndustryFilters}
          />
        )

      case "components":
        return (
          <CheckboxGroup
            title="Components"
            description="Browse screens by the UI primitives they contain."
            values={componentFilters}
            options={ELEMENT_LIST.map((t) => ({
              value: t,
              label: t,
              hint: ELEMENT_META[t]?.blurb,
            }))}
            onChange={(v) => setComponentFilters(v as ElementTag[])}
          />
        )
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Filters"
    >
      {/* Backdrop */}
      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-sm animate-in fade-in duration-150"
      />

      {/* Panel — anchored right, full height */}
      <aside
        className="
          absolute right-0 top-0 h-full w-full max-w-[920px]
          bg-popover border-l border-border shadow-2xl shadow-foreground/20
          flex flex-col
          animate-in slide-in-from-right duration-200
        "
      >
        {/* Header row — search + reset + close */}
        <header className="flex items-center gap-3 px-5 py-4 border-b border-border">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search filters"
              className="w-full h-10 pl-10 pr-4 rounded-full bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/30 transition-colors"
            />
          </div>
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset all
          </button>
          <button
            aria-label="Close filters"
            onClick={onClose}
            className="w-10 h-10 grid place-items-center rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Body — two columns */}
        <div className="flex-1 min-h-0 flex">
          {/* Left: group navigation */}
          <nav className="w-64 shrink-0 border-r border-border overflow-y-auto py-3 px-3 flex flex-col gap-1">
            {filteredGroups.map((g) => {
              const Icon = g.icon
              const isOpen = expanded.has(g.id)
              const isActive = activeGroup === g.id
              const anyActive = g.leaves.some((l) => l.hasActive)
              return (
                <div key={g.id}>
                  <button
                    onClick={() => toggleGroup(g.id)}
                    className={`w-full flex items-center gap-2 px-3 h-9 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                    }`}
                  >
                    {isOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="flex-1 text-left uppercase tracking-wider text-[11px]">
                      {g.label}
                    </span>
                    {anyActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <ul className="pl-8 pb-1">
                      {g.leaves.map((leaf) => (
                        <li key={leaf.id}>
                          <button
                            onClick={() => setActiveGroup(g.id)}
                            className={`w-full flex items-center gap-2 px-3 h-8 rounded-md text-[13px] transition-colors ${
                              isActive
                                ? "bg-muted/80 text-foreground"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                            }`}
                          >
                            <span className="flex-1 text-left truncate">
                              {leaf.label}
                            </span>
                            {leaf.hasActive && (
                              <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            })}

            {filteredGroups.length === 0 && (
              <p className="px-3 py-8 text-xs text-muted-foreground text-center">
                No filters match &ldquo;{query}&rdquo;
              </p>
            )}
          </nav>

          {/* Right: selected group content */}
          <div className="flex-1 min-w-0 overflow-y-auto px-8 py-7">
            {renderRightPane()}
          </div>
        </div>

        {/* Footer — apply CTA */}
        <footer className="border-t border-border px-5 py-4 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Filters apply as you change them.
          </p>
          <button
            onClick={onClose}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-foreground text-background text-sm font-semibold hover:bg-foreground/90 transition-colors"
          >
            See {resultCount.toLocaleString()}{" "}
            {resultCount === 1 ? "result" : "results"}
          </button>
        </footer>
      </aside>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* RadioGroup — single-select facet (used for Platform)                */
/* ------------------------------------------------------------------ */

function RadioGroup({
  title,
  description,
  value,
  onChange,
  options,
}: {
  title: string
  description?: string
  value: string
  onChange: (v: string) => void
  options: {
    value: string
    label: string
    hint?: string
    icon?: React.ComponentType<{ className?: string }>
  }[]
}) {
  return (
    <section>
      <header className="mb-4">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        {description && (
          <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
        )}
      </header>
      <ul className="flex flex-col">
        {options.map((opt, i) => {
          const selected = opt.value === value
          const Icon = opt.icon
          return (
            <li key={opt.value}>
              <button
                role="radio"
                aria-checked={selected}
                onClick={() => onChange(opt.value)}
                className={`w-full flex items-center gap-3 py-3 text-left transition-colors ${
                  i === 0 ? "" : "border-t border-border"
                }`}
              >
                {Icon && (
                  <Icon
                    className={`w-4 h-4 ${
                      selected ? "text-foreground" : "text-muted-foreground"
                    }`}
                  />
                )}
                <span className="flex-1 min-w-0">
                  <span className="block text-sm text-foreground">
                    {opt.label}
                  </span>
                  {opt.hint && (
                    <span className="block text-xs text-muted-foreground mt-0.5">
                      {opt.hint}
                    </span>
                  )}
                </span>
                {/* Radio affordance */}
                <span
                  className={`w-4 h-4 rounded-full border-2 grid place-items-center transition-colors ${
                    selected ? "border-brand" : "border-border"
                  }`}
                >
                  {selected && (
                    <span className="w-1.5 h-1.5 rounded-full bg-brand" />
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* CheckboxGroup — multi-select facet (used for most filters)          */
/* ------------------------------------------------------------------ */

function CheckboxGroup({
  title,
  description,
  values,
  onChange,
  options,
}: {
  title: string
  description?: string
  values: string[]
  onChange: (next: string[]) => void
  options: {
    value: string
    label: string
    hint?: string
  }[]
}) {
  const toggle = (v: string) => {
    if (values.includes(v)) onChange(values.filter((x) => x !== v))
    else onChange([...values, v])
  }

  const anySelected = values.length > 0

  return (
    <section>
      <header className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-foreground">{title}</h3>
          {description && (
            <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
          )}
        </div>
        {anySelected && (
          <button
            onClick={() => onChange([])}
            className="shrink-0 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Clear ({values.length})
          </button>
        )}
      </header>
      <ul className="flex flex-col">
        {options.map((opt, i) => {
          const selected = values.includes(opt.value)
          return (
            <li key={opt.value}>
              <button
                role="checkbox"
                aria-checked={selected}
                onClick={() => toggle(opt.value)}
                className={`w-full flex items-center gap-3 py-3 text-left transition-colors ${
                  i === 0 ? "" : "border-t border-border"
                }`}
              >
                {/* Checkbox affordance */}
                <span
                  className={`shrink-0 w-4 h-4 rounded border-2 grid place-items-center transition-colors ${
                    selected
                      ? "bg-brand border-brand text-brand-foreground"
                      : "border-border"
                  }`}
                  aria-hidden
                >
                  {selected && <Check className="w-3 h-3" strokeWidth={3.5} />}
                </span>

                <span className="flex-1 min-w-0">
                  <span className="block text-sm text-foreground">
                    {opt.label}
                  </span>
                  {opt.hint && (
                    <span className="block text-xs text-muted-foreground mt-0.5">
                      {opt.hint}
                    </span>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
