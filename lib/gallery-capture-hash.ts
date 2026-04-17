/**
 * URL hash presets for Figma MCP html-to-design captures.
 * Append to localhost URL alongside Figma's #figmacapture=… params.
 *
 * Example:
 *   #figmacapture=…&figmaendpoint=…&figmadelay=2800&g.screen=marketing&g.light=1
 */

import type { ElementTag, MediaType } from "@/lib/inspiration-data"

export type GalleryCaptureScreen =
  | "home"
  | "search"
  | "marketing"
  | "flows"
  | "elements"
  | "element-detail"
  | "more-filters"

export type GalleryCaptureHash = {
  screen: GalleryCaptureScreen
  light: boolean
  tab: "shots" | "marketing" | "flows" | "elements"
  mediaTypeFilters: MediaType[]
  industryFilters: string[]
  categoryFilters: string[]
  componentFilters: ElementTag[]
  sort: "popular" | "newest" | "liked"
  selectedElement: ElementTag | null
  filtersDrawerOpen: boolean
  paletteOpen: boolean
  /** Opens the Sort facet dropdown for screenshots */
  openSortMenu: boolean
}

export const GALLERY_CAPTURE_SCREENS: GalleryCaptureScreen[] = [
  "home",
  "search",
  "marketing",
  "flows",
  "elements",
  "element-detail",
  "more-filters",
]

function parseList(s: string | null): string[] {
  if (!s?.trim()) return []
  return s.split(",").map((x) => x.trim()).filter(Boolean)
}

/** Parse `g.*` keys from the full hash string (including Figma keys). */
export function parseGalleryCaptureHash(hash: string): Partial<GalleryCaptureHash> | null {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash
  if (!raw.includes("g.screen=") && !raw.includes("g.screen%3D")) return null
  const q = new URLSearchParams(raw)
  const screen = q.get("g.screen") as GalleryCaptureScreen | null
  if (!screen || !GALLERY_CAPTURE_SCREENS.includes(screen)) return null

  const light = q.get("g.light") === "1" || q.get("g.light") === "true"
  const mediaRaw = q.get("g.media")
  const mediaTypeFilters = (parseList(mediaRaw) as MediaType[]).filter((m) =>
    ["static", "video", "animation"].includes(m),
  ) as MediaType[]

  const industryFilters = parseList(q.get("g.industry"))
  const categoryFilters = parseList(q.get("g.category"))
  const componentFilters = (parseList(q.get("g.components")) as ElementTag[]).filter(Boolean)
  const sort = (q.get("g.sort") as GalleryCaptureHash["sort"]) || "popular"
  const sortOk = sort === "popular" || sort === "newest" || sort === "liked" ? sort : "popular"

  const el = q.get("g.element") as ElementTag | null
  const selectedElement =
    el && typeof el === "string" ? (el as ElementTag) : null

  const filtersDrawerOpen =
    q.get("g.drawer") === "1" || q.get("g.drawer") === "true" || screen === "more-filters"
  const paletteOpen =
    q.get("g.palette") === "1" || q.get("g.palette") === "true" || screen === "search"
  const openSortMenu = q.get("g.sortmenu") === "1" || q.get("g.sortmenu") === "true"

  let tab: GalleryCaptureHash["tab"] = "shots"
  if (screen === "marketing") tab = "marketing"
  else if (screen === "flows") tab = "flows"
  else if (screen === "elements" || screen === "element-detail") tab = "elements"
  else if (screen === "search") tab = "shots"
  else tab = "shots"

  return {
    screen,
    light,
    tab,
    mediaTypeFilters,
    industryFilters,
    categoryFilters,
    componentFilters,
    sort: sortOk,
    selectedElement: screen === "element-detail" ? selectedElement ?? "Sidebar" : null,
    filtersDrawerOpen,
    paletteOpen,
    openSortMenu,
  }
}

export function galleryHashToPreset(p: Partial<GalleryCaptureHash>): GalleryCaptureHash {
  return {
    screen: p.screen ?? "home",
    light: p.light ?? false,
    tab: p.tab ?? "shots",
    mediaTypeFilters: p.mediaTypeFilters ?? [],
    industryFilters: p.industryFilters ?? [],
    categoryFilters: p.categoryFilters ?? [],
    componentFilters: p.componentFilters ?? [],
    sort: p.sort ?? "popular",
    selectedElement: p.selectedElement ?? null,
    filtersDrawerOpen: p.filtersDrawerOpen ?? false,
    paletteOpen: p.paletteOpen ?? false,
    openSortMenu: p.openSortMenu ?? false,
  }
}
