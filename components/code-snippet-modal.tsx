"use client"

import { useEffect, useMemo, useState } from "react"
import {
  X,
  Code2,
  Check,
  Link2,
  Tag as TagIcon,
  Eye,
  Lock,
  Globe,
  Sparkles,
  ChevronDown,
} from "lucide-react"

type Language = {
  id: string
  label: string
  extension: string
}

const LANGUAGES: Language[] = [
  { id: "tsx", label: "TypeScript / React", extension: "tsx" },
  { id: "jsx", label: "JavaScript / React", extension: "jsx" },
  { id: "ts", label: "TypeScript", extension: "ts" },
  { id: "js", label: "JavaScript", extension: "js" },
  { id: "vue", label: "Vue", extension: "vue" },
  { id: "svelte", label: "Svelte", extension: "svelte" },
  { id: "html", label: "HTML", extension: "html" },
  { id: "css", label: "CSS", extension: "css" },
  { id: "python", label: "Python", extension: "py" },
  { id: "go", label: "Go", extension: "go" },
]

const CATEGORIES = [
  "Button",
  "Form",
  "Input",
  "Card",
  "Navigation",
  "Modal",
  "Table",
  "Chart",
  "Hook",
  "Utility",
  "Animation",
  "Layout",
]

const FRAMEWORKS = ["None", "Next.js", "Tailwind CSS", "shadcn/ui", "Radix UI", "Framer Motion", "Chakra UI"]

const STARTER_CODE = `export function Button({ children, ...props }) {
  return (
    <button
      className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 transition-opacity"
      {...props}
    >
      {children}
    </button>
  )
}
`

export function CodeSnippetModal({ onClose }: { onClose?: () => void }) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [language, setLanguage] = useState<Language>(LANGUAGES[0])
  const [langOpen, setLangOpen] = useState(false)
  const [framework, setFramework] = useState<string>("Next.js")
  const [fwOpen, setFwOpen] = useState(false)
  const [category, setCategory] = useState<string>("Button")
  const [tags, setTags] = useState<string[]>([])
  const [tagDraft, setTagDraft] = useState("")
  const [code, setCode] = useState(STARTER_CODE)
  const [previewUrl, setPreviewUrl] = useState("")
  const [repoUrl, setRepoUrl] = useState("")
  const [visibility, setVisibility] = useState<"public" | "private">("public")
  const [copied, setCopied] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const lineCount = useMemo(() => code.split("\n").length, [code])
  const charCount = code.length

  const addTag = (t: string) => {
    const v = t.trim().replace(/,$/, "")
    if (!v || tags.includes(v)) return
    setTags((prev) => [...prev, v])
    setTagDraft("")
  }

  const removeTag = (t: string) => setTags((prev) => prev.filter((x) => x !== t))

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(code)
    } catch {
      /* noop */
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1400)
  }

  const handleSubmit = () => {
    if (!title.trim()) {
      setToast("Please add a title")
      setTimeout(() => setToast(null), 1800)
      return
    }
    if (!code.trim()) {
      setToast("Your snippet is empty")
      setTimeout(() => setToast(null), 1800)
      return
    }
    setToast(`Submitted "${title}"`)
    setTimeout(() => {
      onClose?.()
    }, 900)
  }

  const canSubmit = title.trim().length > 0 && code.trim().length > 0

  /* Close dropdowns on outside click */
  useEffect(() => {
    if (!langOpen && !fwOpen) return
    const onClick = () => {
      setLangOpen(false)
      setFwOpen(false)
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [langOpen, fwOpen])

  return (
    <div className="w-full max-w-5xl bg-card border border-border rounded-2xl overflow-hidden flex flex-col max-h-[calc(100vh-3rem)]">
      {/* Header */}
      <header className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 shrink-0 rounded-xl bg-brand/15 text-brand grid place-items-center">
            <Code2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-foreground truncate">Share a code snippet</h2>
            <p className="text-xs text-muted-foreground truncate">
              Post a component, hook, or utility for the community to study and remix.
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          aria-label="Close"
          className="w-8 h-8 grid place-items-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </header>

      {/* Body */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] flex-1 min-h-0 overflow-hidden">
        {/* Code editor pane */}
        <div className="flex flex-col border-b lg:border-b-0 lg:border-r border-border min-h-0 bg-muted/30">
          {/* Editor chrome */}
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-border bg-muted/60">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
              </div>
              <span className="text-xs font-mono text-muted-foreground truncate pl-2">
                {title ? title.toLowerCase().replace(/\s+/g, "-") : "untitled"}.{language.extension}
              </span>
            </div>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-background transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Code2 className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          {/* Code textarea with line numbers */}
          <div className="relative flex-1 min-h-[340px] overflow-hidden flex">
            <div
              aria-hidden
              className="shrink-0 select-none text-right py-3 pl-4 pr-3 bg-muted/40 border-r border-border text-[11px] font-mono leading-5 text-muted-foreground"
            >
              {Array.from({ length: Math.max(lineCount, 12) }).map((_, i) => (
                <div key={i} className="tabular-nums">
                  {i + 1}
                </div>
              ))}
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="flex-1 w-full resize-none bg-transparent outline-none py-3 px-4 text-[13px] font-mono leading-5 text-foreground placeholder:text-muted-foreground"
              placeholder="// Paste or type your snippet here…"
            />
          </div>

          {/* Editor footer */}
          <div className="flex items-center justify-between gap-3 px-4 py-2 border-t border-border bg-muted/60 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-3">
              <span>{language.label}</span>
              <span className="opacity-40">·</span>
              <span>{lineCount} lines</span>
              <span className="opacity-40">·</span>
              <span>{charCount} chars</span>
            </div>
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Syntax preview only
            </span>
          </div>
        </div>

        {/* Metadata pane */}
        <aside className="overflow-y-auto p-5 flex flex-col gap-5 bg-background">
          <Field label="Title" required>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Floating CTA button"
              className="w-full h-9 bg-muted border border-border rounded-lg px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-foreground/30 transition-colors"
            />
          </Field>

          <Field label="Description">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="One-line summary of what this does and when to use it."
              rows={2}
              className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-foreground/30 transition-colors resize-none"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Language">
              <Dropdown
                open={langOpen}
                setOpen={setLangOpen}
                value={language.label}
                options={LANGUAGES.map((l) => ({ key: l.id, label: l.label, onSelect: () => setLanguage(l) }))}
              />
            </Field>
            <Field label="Framework">
              <Dropdown
                open={fwOpen}
                setOpen={setFwOpen}
                value={framework}
                options={FRAMEWORKS.map((f) => ({ key: f, label: f, onSelect: () => setFramework(f) }))}
              />
            </Field>
          </div>

          <Field label="Category">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => {
                const active = category === c
                return (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`h-7 px-2.5 rounded-full text-xs border transition-colors ${
                      active
                        ? "bg-foreground text-background border-foreground"
                        : "bg-background text-muted-foreground border-border hover:text-foreground hover:border-foreground/30"
                    }`}
                  >
                    {c}
                  </button>
                )
              })}
            </div>
          </Field>

          <Field label="Tags">
            <div className="flex flex-wrap items-center gap-1.5 min-h-[36px] p-1.5 bg-muted border border-border rounded-lg focus-within:border-foreground/30 transition-colors">
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 h-6 pl-2 pr-1 rounded-full bg-background text-xs text-foreground border border-border"
                >
                  <TagIcon className="w-3 h-3 text-muted-foreground" />
                  {t}
                  <button
                    onClick={() => removeTag(t)}
                    className="w-4 h-4 grid place-items-center rounded-full hover:bg-muted text-muted-foreground"
                    aria-label={`Remove ${t}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault()
                    addTag(tagDraft)
                  } else if (e.key === "Backspace" && !tagDraft && tags.length > 0) {
                    removeTag(tags[tags.length - 1])
                  }
                }}
                placeholder={tags.length === 0 ? "animation, responsive, a11y…" : ""}
                className="flex-1 min-w-[100px] h-6 bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none px-1"
              />
            </div>
          </Field>

          <Field label="Preview URL" hint="Optional">
            <LinkInput value={previewUrl} onChange={setPreviewUrl} placeholder="https://v0.app/preview/…" />
          </Field>

          <Field label="Repository" hint="Optional">
            <LinkInput value={repoUrl} onChange={setRepoUrl} placeholder="github.com/you/repo" />
          </Field>

          <Field label="Visibility">
            <div className="grid grid-cols-2 gap-1.5 bg-muted border border-border rounded-lg p-1">
              <VisibilityOption
                active={visibility === "public"}
                icon={Globe}
                label="Public"
                onClick={() => setVisibility("public")}
              />
              <VisibilityOption
                active={visibility === "private"}
                icon={Lock}
                label="Private"
                onClick={() => setVisibility("private")}
              />
            </div>
          </Field>
        </aside>
      </div>

      {/* Footer */}
      <footer className="flex items-center justify-between gap-3 px-5 py-3 border-t border-border bg-muted/30">
        <div className="flex items-center gap-2 text-xs text-muted-foreground min-w-0">
          {toast ? (
            <span className="inline-flex items-center gap-1.5 text-foreground">
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              {toast}
            </span>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                Snippet will be reviewed before appearing in the public gallery.
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onClose}
            className="text-sm text-muted-foreground hover:text-foreground px-4 py-2 rounded-md hover:bg-muted transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="inline-flex items-center gap-2 text-sm font-medium text-background bg-foreground hover:bg-foreground/90 disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2 rounded-md transition-colors"
          >
            <Code2 className="w-3.5 h-3.5" />
            Submit snippet
          </button>
        </div>
      </footer>
    </div>
  )
}

/* ---------- Small sub-components ---------- */

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string
  required?: boolean
  hint?: string
  children: React.ReactNode
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        <span>
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </span>
        {hint && <span className="normal-case tracking-normal text-[10px] opacity-70">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

function Dropdown({
  open,
  setOpen,
  value,
  options,
}: {
  open: boolean
  setOpen: (v: boolean) => void
  value: string
  options: { key: string; label: string; onSelect: () => void }[]
}) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setOpen(!open)
        }}
        className="w-full inline-flex items-center justify-between h-9 bg-muted border border-border rounded-lg px-3 text-sm text-foreground hover:border-foreground/30 transition-colors"
      >
        <span className="truncate">{value}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-lg shadow-xl overflow-hidden z-20 max-h-56 overflow-y-auto"
        >
          {options.map((o) => {
            const active = o.label === value
            return (
              <button
                key={o.key}
                onClick={() => {
                  o.onSelect()
                  setOpen(false)
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm text-left transition-colors ${
                  active ? "bg-muted text-foreground" : "text-foreground hover:bg-muted/60"
                }`}
              >
                <span className="truncate">{o.label}</span>
                {active && <Check className="w-3.5 h-3.5 text-brand" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function LinkInput({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <div className="inline-flex items-center gap-2 w-full h-9 bg-muted border border-border rounded-lg px-3 focus-within:border-foreground/30 transition-colors">
      <Link2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
      />
    </div>
  )
}

function VisibilityOption({
  active,
  icon: Icon,
  label,
  onClick,
}: {
  active: boolean
  icon: React.ComponentType<{ className?: string }>
  label: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 h-8 rounded-md text-xs font-medium transition-colors ${
        active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  )
}
