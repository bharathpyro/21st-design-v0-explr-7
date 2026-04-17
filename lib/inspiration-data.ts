/* =====================================================================
 * SHARED INSPIRATION DATA
 * ---------------------------------------------------------------------
 * Central source of truth for Shots, Flows and Marketing pages so that
 * Collections, Elements browser and "More like this" can query across
 * types without circular imports.
 * =================================================================== */

import type { ComponentType } from "react"
import {
  BarChart3,
  Film,
  Image as ImageIcon,
  Inbox,
  PanelBottom,
  PanelLeft,
  Play,
  Rss,
  Search,
  Sparkles,
  Tag,
  TextCursorInput,
  User,
  Loader2,
  LayoutGrid,
} from "lucide-react"

/* ---------- Types ---------- */

export type Platform = "web" | "ios"

/**
 * Media type of a submission. Deliberately separate from category/industry so
 * users can filter "just video walkthroughs" across any content tab.
 */
export type MediaType = "static" | "video" | "animation"

export const MEDIA_META: Record<
  MediaType | "all",
  { label: string; icon: ComponentType<{ className?: string }>; blurb: string }
> = {
  all:       { label: "All media",  icon: LayoutGrid, blurb: "Every format" },
  static:    { label: "Static",     icon: ImageIcon,  blurb: "Screenshots & page captures" },
  video:     { label: "Video",      icon: Play,       blurb: "Recorded walkthroughs" },
  animation: { label: "Animation",  icon: Sparkles,   blurb: "Looping motion & micro-interactions" },
}

/* Silence unused imports when tree-shaking is disabled. */
void Film

/** UI primitives that appear inside a screen — orthogonal to category. */
export type ElementTag =
  | "Sidebar"
  | "Tab bar"
  | "Chart"
  | "Form"
  | "Pricing card"
  | "Feed"
  | "Avatar"
  | "Empty state"
  | "Search bar"
  | "Progress"

export type ItemType = "shot" | "flow" | "marketing"

export interface Shot {
  id: string
  title: string
  subtitle: string
  author: string
  thumb: string
  category: string
  platform: Platform
  elements: ElementTag[]
  views: number
  likes: number
}

export interface MarketingPage {
  id: string
  title: string
  site: string
  author: string
  thumb: string
  sections: string[]
  category: string
  views: number
  likes: number
}

export interface FlowScreen {
  src: string
  label: string
}

export interface Flow {
  id: string
  title: string
  description: string
  author: string
  app: string
  appColor: string
  platform: Platform
  industry: string
  category: string
  complexity: "Simple" | "Medium" | "Complex"
  duration: string
  screens: FlowScreen[]
  views: number
  likes: number
  updatedAt: string
}

/* ---------- Element tag metadata ---------- */

export const ELEMENT_META: Record<
  ElementTag,
  { icon: ComponentType<{ className?: string }>; blurb: string }
> = {
  Sidebar: { icon: PanelLeft, blurb: "Persistent left navigation" },
  "Tab bar": { icon: PanelBottom, blurb: "Bottom tab navigation on mobile" },
  Chart: { icon: BarChart3, blurb: "Graphs, sparklines, and data viz" },
  Form: { icon: TextCursorInput, blurb: "Input, validation, and multi-step forms" },
  "Pricing card": { icon: Tag, blurb: "Plan tiers and paywalls" },
  Feed: { icon: Rss, blurb: "Activity lists and scrollable timelines" },
  Avatar: { icon: User, blurb: "User pictures, initials, and stacks" },
  "Empty state": { icon: Inbox, blurb: "Zero-data prompts and illustrations" },
  "Search bar": { icon: Search, blurb: "Search inputs and command palettes" },
  Progress: { icon: Loader2, blurb: "Steppers, rings, and progress bars" },
}

export const ELEMENT_LIST: ElementTag[] = Object.keys(ELEMENT_META) as ElementTag[]

/* ---------- Media type resolver ----------
 *
 * Seeds every item with a deterministic media type derived from its id so
 * we can demo the filter without back-filling dozens of records. In a real
 * product this would be a column on each item.
 *
 * Distribution target roughly: 65% static, 20% video, 15% animation.
 */
const MEDIA_OVERRIDES: Record<string, MediaType> = {
  /* Flows tend to be narrated walkthroughs */
  f1: "video",
  f2: "video",
  f3: "animation",
  f4: "video",
  f5: "animation",
  f6: "video",
  /* A couple of shots as motion highlights */
  s4: "animation",
  s6: "animation",
  s9: "video",
  s11: "animation",
  /* Marketing pages — occasional demo videos */
  m1: "video",
  m3: "animation",
}

export function getMedia(id: string): MediaType {
  return MEDIA_OVERRIDES[id] ?? "static"
}

export const MEDIA_LIST: MediaType[] = ["static", "video", "animation"]

/* ---------- Shots ---------- */

export const SHOTS: Shot[] = [
  {
    id: "s1",
    title: "Linear",
    subtitle: "Project tracker overview",
    author: "Bharad",
    thumb: "/sample-screen-1.jpg",
    category: "Dashboard",
    platform: "web",
    elements: ["Sidebar", "Chart", "Search bar"],
    views: 12400,
    likes: 842,
  },
  {
    id: "s2",
    title: "Reflect",
    subtitle: "Onboarding sign-up",
    author: "Ayesha",
    thumb: "/ios-1.jpg",
    category: "Onboarding",
    platform: "ios",
    elements: ["Form", "Progress"],
    views: 8900,
    likes: 612,
  },
  {
    id: "s3",
    title: "Synthesia",
    subtitle: "Preferences panel",
    author: "Mateo",
    thumb: "/sample-screen-3.jpg",
    category: "Settings",
    platform: "web",
    elements: ["Form", "Sidebar"],
    views: 5200,
    likes: 318,
  },
  {
    id: "s4",
    title: "Glaze",
    subtitle: "Waitlist landing hero",
    author: "Bharad",
    thumb: "/shot-4.jpg",
    category: "Hero",
    platform: "web",
    elements: ["Form", "Avatar"],
    views: 21300,
    likes: 1504,
  },
  {
    id: "s5",
    title: "Tier",
    subtitle: "Pricing & plans",
    author: "Priya",
    thumb: "/shot-5.jpg",
    category: "Pricing",
    platform: "web",
    elements: ["Pricing card"],
    views: 7410,
    likes: 402,
  },
  {
    id: "s6",
    title: "Pulse",
    subtitle: "Activity feed",
    author: "Jon",
    thumb: "/ios-2.jpg",
    category: "Feed",
    platform: "ios",
    elements: ["Feed", "Avatar", "Tab bar"],
    views: 3980,
    likes: 247,
  },
  {
    id: "s7",
    title: "Ledger",
    subtitle: "Portfolio dashboard",
    author: "Amir",
    thumb: "/shot-7.jpg",
    category: "Dashboard",
    platform: "web",
    elements: ["Chart", "Sidebar"],
    views: 15800,
    likes: 990,
  },
  {
    id: "s8",
    title: "Marketplace",
    subtitle: "Product detail page",
    author: "Sana",
    thumb: "/shot-8.jpg",
    category: "E-commerce",
    platform: "web",
    elements: ["Form", "Avatar"],
    views: 6620,
    likes: 441,
  },
  {
    id: "s9",
    title: "Converse",
    subtitle: "AI chat landing",
    author: "Bharad",
    thumb: "/shot-9.jpg",
    category: "Hero",
    platform: "web",
    elements: ["Search bar", "Avatar"],
    views: 18200,
    likes: 1237,
  },
  {
    id: "s10",
    title: "Coin",
    subtitle: "Finance home screen",
    author: "Amir",
    thumb: "/ios-3.jpg",
    category: "Dashboard",
    platform: "ios",
    elements: ["Chart", "Tab bar"],
    views: 9120,
    likes: 678,
  },
  {
    id: "s11",
    title: "Calm",
    subtitle: "Meditation session",
    author: "Sana",
    thumb: "/ios-4.jpg",
    category: "Feed",
    platform: "ios",
    elements: ["Feed", "Tab bar"],
    views: 4240,
    likes: 312,
  },
  {
    id: "s12",
    title: "Stride",
    subtitle: "Activity rings",
    author: "Jon",
    thumb: "/ios-5.jpg",
    category: "Dashboard",
    platform: "ios",
    elements: ["Chart", "Progress", "Tab bar"],
    views: 11050,
    likes: 801,
  },
]

/* ---------- Marketing pages ---------- */

export const MARKETING: MarketingPage[] = [
  {
    id: "m1",
    title: "Atlas Homepage",
    site: "atlas.so",
    author: "Bharad",
    thumb: "/mkt-1.jpg",
    sections: ["Hero", "Features", "CTA"],
    category: "Hero",
    views: 14200,
    likes: 920,
  },
  {
    id: "m2",
    title: "Orbit Features",
    site: "orbit.app",
    author: "Priya",
    thumb: "/mkt-2.jpg",
    sections: ["Features", "Testimonials"],
    category: "Features",
    views: 8300,
    likes: 514,
  },
  {
    id: "m3",
    title: "Flux Launch",
    site: "flux.new",
    author: "Mateo",
    thumb: "/mkt-3.jpg",
    sections: ["CTA", "Hero"],
    category: "CTA",
    views: 6420,
    likes: 402,
  },
  {
    id: "m4",
    title: "Plan Pricing",
    site: "planbase.io",
    author: "Ayesha",
    thumb: "/mkt-4.jpg",
    sections: ["Pricing", "FAQ"],
    category: "Pricing",
    views: 5180,
    likes: 298,
  },
  {
    id: "m5",
    title: "Beam Stories",
    site: "getbeam.co",
    author: "Sana",
    thumb: "/mkt-5.jpg",
    sections: ["Testimonials", "Hero"],
    category: "Testimonials",
    views: 4780,
    likes: 264,
  },
  {
    id: "m6",
    title: "Echo Help",
    site: "echo.docs",
    author: "Jon",
    thumb: "/mkt-6.jpg",
    sections: ["FAQ", "CTA"],
    category: "FAQ",
    views: 3210,
    likes: 181,
  },
]

/* ---------- Flows ---------- */

export const FLOWS: Flow[] = [
  {
    id: "f1",
    title: "Account sign-up",
    description:
      "A friction-light path from stranger to signed-in user in three focused steps.",
    author: "Bharad",
    app: "Linear",
    appColor: "bg-indigo-500",
    platform: "web",
    industry: "Productivity",
    category: "Sign-up",
    complexity: "Simple",
    duration: "~1 min",
    screens: [
      { src: "/flow-signup-1.jpg", label: "Enter email" },
      { src: "/flow-signup-2.jpg", label: "Verify code" },
      { src: "/flow-signup-3.jpg", label: "Profile setup" },
    ],
    views: 9820,
    likes: 614,
    updatedAt: "2 days ago",
  },
  {
    id: "f2",
    title: "Checkout",
    description:
      "Cart to confirmation with inline validation and a slim progress rail.",
    author: "Sana",
    app: "Marketplace",
    appColor: "bg-emerald-500",
    platform: "web",
    industry: "Commerce",
    category: "Checkout",
    complexity: "Medium",
    duration: "~3 min",
    screens: [
      { src: "/flow-checkout-1.jpg", label: "Review cart" },
      { src: "/flow-checkout-2.jpg", label: "Shipping" },
      { src: "/flow-checkout-3.jpg", label: "Payment" },
      { src: "/flow-checkout-4.jpg", label: "Confirmation" },
    ],
    views: 12450,
    likes: 842,
    updatedAt: "5 days ago",
  },
  {
    id: "f3",
    title: "First-time onboarding",
    description:
      "Warm welcome, preference capture and permission priming without feeling heavy.",
    author: "Ayesha",
    app: "Reflect",
    appColor: "bg-rose-500",
    platform: "ios",
    industry: "Health",
    category: "Onboarding",
    complexity: "Simple",
    duration: "~90 sec",
    screens: [
      { src: "/ios-1.jpg", label: "Welcome" },
      { src: "/ios-4.jpg", label: "Pick goal" },
      { src: "/ios-2.jpg", label: "Allow notifications" },
    ],
    views: 7340,
    likes: 488,
    updatedAt: "1 week ago",
  },
  {
    id: "f4",
    title: "Upgrade to Pro",
    description:
      "Compare plans, pick a tier, then pay — anchored by a persistent summary.",
    author: "Priya",
    app: "Tier",
    appColor: "bg-amber-500",
    platform: "web",
    industry: "SaaS",
    category: "Upgrade",
    complexity: "Medium",
    duration: "~2 min",
    screens: [
      { src: "/shot-5.jpg", label: "Compare plans" },
      { src: "/flow-checkout-3.jpg", label: "Enter payment" },
      { src: "/flow-checkout-4.jpg", label: "Success" },
    ],
    views: 4210,
    likes: 271,
    updatedAt: "3 days ago",
  },
  {
    id: "f5",
    title: "iOS paywall",
    description:
      "A single-screen soft paywall with clear value framing and a bypass escape hatch.",
    author: "Jon",
    app: "Stride",
    appColor: "bg-sky-500",
    platform: "ios",
    industry: "Health",
    category: "Upgrade",
    complexity: "Simple",
    duration: "~30 sec",
    screens: [
      { src: "/ios-5.jpg", label: "Benefits" },
      { src: "/ios-3.jpg", label: "Select plan" },
      { src: "/ios-4.jpg", label: "Confirm" },
    ],
    views: 5860,
    likes: 394,
    updatedAt: "4 days ago",
  },
  {
    id: "f6",
    title: "Trial sign-up",
    description:
      "Convert marketing traffic into a no-credit-card trial with zero speed bumps.",
    author: "Mateo",
    app: "Flux",
    appColor: "bg-violet-500",
    platform: "web",
    industry: "SaaS",
    category: "Sign-up",
    complexity: "Simple",
    duration: "~45 sec",
    screens: [
      { src: "/shot-4.jpg", label: "Claim trial" },
      { src: "/flow-signup-1.jpg", label: "Email" },
      { src: "/flow-signup-3.jpg", label: "Workspace" },
    ],
    views: 6720,
    likes: 452,
    updatedAt: "1 day ago",
  },
]

/* =====================================================================
 * LOOKUP + SIMILARITY HELPERS
 * =================================================================== */

export type InspirationItem =
  | { type: "shot"; data: Shot }
  | { type: "flow"; data: Flow }
  | { type: "marketing"; data: MarketingPage }

export function getItemById(
  id: string,
  type: ItemType,
): InspirationItem | null {
  if (type === "shot") {
    const data = SHOTS.find((s) => s.id === id)
    return data ? { type, data } : null
  }
  if (type === "flow") {
    const data = FLOWS.find((f) => f.id === id)
    return data ? { type, data } : null
  }
  const data = MARKETING.find((m) => m.id === id)
  return data ? { type, data } : null
}

/** Thumbnail for any item — uses first screen for flows. */
export function getItemThumb(item: InspirationItem): string {
  if (item.type === "shot") return item.data.thumb
  if (item.type === "marketing") return item.data.thumb
  return item.data.screens[0]?.src ?? "/placeholder.svg"
}

export function getItemTitle(item: InspirationItem): string {
  return item.data.title
}

export function getItemSubtitle(item: InspirationItem): string {
  if (item.type === "shot") return item.data.subtitle
  if (item.type === "marketing") return item.data.site
  return `${item.data.app} · ${item.data.screens.length} steps`
}

/**
 * Rank other shots by similarity to `shot`.
 * Score: category (3) + platform (2) + element overlap (1 each) + author (1).
 */
export function getSimilarShots(shot: Shot, limit = 6): Shot[] {
  return SHOTS.filter((s) => s.id !== shot.id)
    .map((s) => {
      let score = 0
      if (s.category === shot.category) score += 3
      if (s.platform === shot.platform) score += 2
      const overlap = s.elements.filter((e) => shot.elements.includes(e)).length
      score += overlap
      if (s.author === shot.author) score += 1
      return { shot: s, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.shot)
}

export function getSimilarFlows(flow: Flow, limit = 3): Flow[] {
  return FLOWS.filter((f) => f.id !== flow.id)
    .map((f) => {
      let score = 0
      if (f.category === flow.category) score += 3
      if (f.industry === flow.industry) score += 2
      if (f.platform === flow.platform) score += 1
      return { flow: f, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.flow)
}

/** All shots that contain a given element tag. */
export function getShotsByElement(tag: ElementTag): Shot[] {
  return SHOTS.filter((s) => s.elements.includes(tag))
}

/** Count how many shots contain each element tag. */
export function getElementCounts(): Record<ElementTag, number> {
  const out = Object.fromEntries(ELEMENT_LIST.map((e) => [e, 0])) as Record<
    ElementTag,
    number
  >
  SHOTS.forEach((s) => s.elements.forEach((e) => (out[e] += 1)))
  return out
}
