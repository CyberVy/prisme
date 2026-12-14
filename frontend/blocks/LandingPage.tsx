"use client"

import { useState } from "react"
import {
    ArrowRight,
    ArrowUpRight,
    Blocks,
    Check,
    Code2,
    Copy,
    Globe2,
    House,
    Layers,
    LayoutGrid,
    Monitor,
    SlidersHorizontal,
    Smartphone,
    Workflow
} from "lucide-react"
import { Badge, Button, ListRow, Text } from "@/components"
import { showcase_controller } from "@/core/controllers"

import type { ShowcaseTabId } from "@/core/controllers"

const TARGETS = [
    { n: "01", name: "Web", detail: "A fast, accessible web application.", tech: "Browser runtime", Icon: Globe2 },
    {
        n: "02",
        name: "PWA",
        detail: "Installable and ready to work offline.",
        tech: "Service worker",
        Icon: Smartphone
    },
    { n: "03", name: "Desktop", detail: "A native desktop experience.", tech: "Tauri · Rust", Icon: Monitor },
    { n: "04", name: "Mobile", detail: "The same app, wherever users are.", tech: "Native bridge", Icon: Smartphone }
] as const

const SHOWCASE_SECTIONS: {
    id: ShowcaseTabId
    number: string
    title: string
    summary: string
    tag: string
    Icon: typeof House
}[] = [
    {
        id: "overview",
        number: "01",
        title: "Overview & Diagnostics",
        summary: "Runtime flags, native bridge capabilities, IPC probe, and shell controls.",
        tag: "RUNTIME",
        Icon: House
    },
    {
        id: "overlays",
        number: "02",
        title: "Overlays",
        summary: "Modals, fullscreen sheets, action sheets, alerts, popovers, and context menus.",
        tag: "PRESENTATION",
        Icon: Layers
    },
    {
        id: "controls",
        number: "03",
        title: "Controls",
        summary: "Buttons, switches, text fields, selects, choice pills, and anchored menus.",
        tag: "INTERACTIVE",
        Icon: SlidersHorizontal
    },
    {
        id: "views",
        number: "04",
        title: "Views & Containers",
        summary: "ViewSwitcher, VirtualGrid, LazyContainer, cards, list rows, and typography.",
        tag: "LAYOUT",
        Icon: LayoutGrid
    }
]

const PRINCIPLES = [
    ["01", "One codebase", "Share UI, business logic, and application state across platforms."],
    ["02", "Web first", "Build with web standards as your application runtime, not as a compromise."],
    ["03", "Native when needed", "Reach platform capabilities through a focused native bridge."]
] as const

const QUICK_START_COMMANDS = [
    { id: "create", step: "01 — CREATE A PROJECT", command: "npm create prisme" },
    { id: "dev", step: "02 — START DEVELOPING", command: "npm run dev" }
] as const

function scroll_to_section(section_id: string): void {
    document.getElementById(section_id)?.scrollIntoView({ behavior: "smooth" })
}

function LandingPage() {
    const [copied_command_id, set_copied_command_id] = useState<string | null>(null)

    const copy_command = async (id: string, command: string) => {
        try {
            await navigator.clipboard?.writeText(command)
            set_copied_command_id(id)
        } catch {
            // Clipboard API unavailable in restricted contexts
        }
    }

    return (
        <div className="min-h-screen bg-background pt-ui-top-clearance text-foreground selection:bg-foreground selection:text-background">
            <header className="border-b border-ui-separator">
                <div className="mx-auto flex h-17 max-w-7xl items-center justify-between px-6 lg:px-10">
                    <a href="#top" className="flex items-center gap-3 font-semibold tracking-tight text-ui-label">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-ui-fill-solid text-ui-label-inverse">
                            <Code2 size={17} />
                        </span>
                        <span>
                            prisme<span className="text-ui-label-tertiary">.</span>
                        </span>
                    </a>

                    <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
                        <a
                            href="#platforms"
                            className="text-[13px] text-ui-label-secondary transition-colors hover:text-ui-label"
                        >
                            Platforms
                        </a>
                        <a
                            href="#architecture"
                            className="text-[13px] text-ui-label-secondary transition-colors hover:text-ui-label"
                        >
                            Architecture
                        </a>
                        <a
                            href="#components"
                            className="text-[13px] text-ui-label-secondary transition-colors hover:text-ui-label"
                        >
                            UI Kit
                        </a>
                        <a
                            href="#start"
                            className="text-[13px] text-ui-label-secondary transition-colors hover:text-ui-label"
                        >
                            Quick start
                        </a>
                    </nav>

                    <Button
                        variant="secondary"
                        size="sm"
                        shape="pill"
                        onClick={() => showcase_controller.open("overview")}
                        className="h-9 px-4"
                    >
                        <span>UI Showcase</span>
                        <ArrowUpRight size={14} />
                    </Button>
                </div>
            </header>

            <main id="top">
                <section className="relative overflow-hidden border-b border-ui-separator">
                    <div className="pointer-events-none absolute inset-0 opacity-30 bg-[linear-gradient(to_right,color-mix(in_srgb,var(--color-decorative-neutral-500)_15%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--color-decorative-neutral-500)_15%,transparent)_1px,transparent_1px)] bg-size-[72px_72px]" />
                    <div className="relative mx-auto grid min-h-162.5 max-w-7xl items-center gap-16 px-6 py-24 lg:grid-cols-[1.1fr_.9fr] lg:px-10 lg:py-32">
                        <div>
                            <Badge
                                tone="custom"
                                shape="pill"
                                mono
                                className="mb-8 gap-2 border border-ui-border bg-background/90 px-3 py-1.5 tracking-widest text-ui-label-secondary"
                            >
                                <span className="size-1.5 rounded-full bg-ui-fill-solid" />
                                CROSS-PLATFORM APPLICATION FRAMEWORK
                            </Badge>

                            <h1 className="text-[clamp(3.6rem,8vw,7.5rem)] font-semibold leading-[.91] tracking-[-.075em] text-ui-label">
                                The Web is
                                <br />
                                the <span className="text-ui-label-tertiary">Application.</span>
                            </h1>

                            <Text
                                as="p"
                                variant="body"
                                tone="secondary"
                                className="mt-9 max-w-xl text-base leading-8 sm:text-lg"
                            >
                                Build modern applications with web technologies. Ship to the browser, install as a PWA,
                                or go native — from one codebase.
                            </Text>

                            <div className="mt-10 flex flex-wrap gap-3">
                                <Button
                                    variant="primary"
                                    size="md"
                                    shape="pill"
                                    onClick={() => scroll_to_section("start")}
                                    className="h-12 gap-3 px-6 text-sm"
                                >
                                    <span>Start building</span>
                                    <ArrowRight size={16} />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="md"
                                    shape="pill"
                                    onClick={() => showcase_controller.open("overview")}
                                    className="h-12 gap-2.5 px-6 text-sm"
                                >
                                    <span>Explore UI Showcase</span>
                                    <ArrowUpRight size={16} />
                                </Button>
                            </div>

                            <div className="mt-16 flex flex-wrap gap-6">
                                {(["React 19", "Vite", "Tauri 2", "TypeScript"] as const).map((tech) => (
                                    <Text key={tech} variant="overline" tone="tertiary" mono>
                                        {tech}
                                    </Text>
                                ))}
                            </div>
                        </div>

                        <div className="relative mx-auto w-full max-w-120 overflow-hidden rounded-3xl border border-ui-border bg-ui-fill-faint shadow-ui-elevated">
                            <div className="flex h-12 items-center justify-between border-b border-ui-separator px-5">
                                <div className="flex gap-1.5">
                                    <i className="size-2 rounded-full bg-ui-fill-hover" />
                                    <i className="size-2 rounded-full bg-ui-fill-hover" />
                                    <i className="size-2 rounded-full bg-ui-fill-hover" />
                                </div>
                                <Text variant="overline" tone="tertiary" mono className="normal-case tracking-normal">
                                    prisme / frontend
                                </Text>
                                <Badge tone="subtle" shape="pill" mono>
                                    TSX
                                </Badge>
                            </div>

                            <div className="p-5 sm:p-7">
                                <div className="mb-6 flex items-center justify-between gap-4">
                                    <div>
                                        <Text as="div" variant="overline" tone="tertiary" mono>
                                            Project overview
                                        </Text>
                                        <Text as="div" variant="title" className="mt-1.5 text-xl">
                                            One app. Every screen.
                                        </Text>
                                    </div>
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-ui-fill-solid text-ui-label-inverse">
                                        <Blocks size={19} />
                                    </div>
                                </div>

                                <div className="divide-y divide-ui-separator overflow-hidden rounded-2xl border border-ui-border bg-background">
                                    {TARGETS.map(({ n, name, tech, Icon }) => (
                                        <ListRow
                                            key={n}
                                            size="sm"
                                            leading={
                                                <div className="flex size-9 items-center justify-center rounded-xl bg-ui-fill-subtle text-ui-label">
                                                    <Icon size={17} />
                                                </div>
                                            }
                                            title={name}
                                            subtitle={tech}
                                            trailing={
                                                <div className="flex items-center gap-2">
                                                    <Badge tone="subtle" shape="pill" mono>
                                                        {n}
                                                    </Badge>
                                                    <ArrowUpRight size={14} className="text-ui-label-tertiary" />
                                                </div>
                                            }
                                            on_click={() => showcase_controller.open("overview")}
                                        />
                                    ))}
                                </div>

                                <div className="mt-5 flex items-center justify-between border-t border-ui-separator pt-4">
                                    <Text variant="overline" tone="tertiary" mono>
                                        SHARED APPLICATION CORE
                                    </Text>
                                    <Badge tone="solid" shape="pill" mono>
                                        READY
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="platforms" className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
                    <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
                        <div>
                            <Text as="div" variant="overline" tone="tertiary" mono className="tracking-[.2em]">
                                01 / ONE CODEBASE, FOUR TARGETS
                            </Text>
                            <h2 className="mt-5 text-4xl font-semibold tracking-[-.055em] sm:text-5xl">
                                Meet your users
                                <br />
                                where they are.
                            </h2>
                        </div>
                        <Text as="p" variant="body" tone="secondary" className="max-w-sm leading-6">
                            Different platforms. Familiar web standards. One consistent application experience, without
                            maintaining four separate products.
                        </Text>
                    </div>

                    <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-ui-border bg-ui-separator sm:grid-cols-2 lg:grid-cols-4">
                        {TARGETS.map(({ n, name, detail, Icon }) => (
                            <article
                                key={n}
                                className="min-h-56.25 bg-background p-7 transition-colors hover:bg-ui-fill-faint"
                            >
                                <div className="flex items-center justify-between">
                                    <Text variant="overline" tone="tertiary" mono>
                                        /{n}
                                    </Text>
                                    <Icon size={20} className="text-ui-label-secondary" />
                                </div>
                                <Text as="h3" variant="title" className="mt-12 text-xl">
                                    {name}
                                </Text>
                                <Text as="p" variant="callout" tone="secondary" className="mt-3 leading-6">
                                    {detail}
                                </Text>
                            </article>
                        ))}
                    </div>
                </section>

                <section id="architecture" className="border-y border-ui-separator bg-ui-fill-faint">
                    <div className="mx-auto grid max-w-7xl gap-16 px-6 py-24 lg:grid-cols-[.8fr_1.2fr] lg:px-10 lg:py-32">
                        <div>
                            <Text as="div" variant="overline" tone="tertiary" mono className="tracking-[.2em]">
                                02 / UNDER THE HOOD
                            </Text>
                            <h2 className="mt-5 text-4xl font-semibold tracking-[-.055em] sm:text-5xl">
                                A clear core.
                                <br />A flexible edge.
                            </h2>
                            <Text as="p" variant="body" tone="secondary" className="mt-7 max-w-md leading-7">
                                Keep application logic independent from the interface and the platform. Each layer has a
                                clear responsibility, so your app stays easier to reason about as it grows.
                            </Text>
                        </div>

                        <div className="rounded-3xl border border-ui-border bg-background p-5 sm:p-8">
                            <div className="mb-5 flex justify-between">
                                <Text variant="overline" tone="tertiary" mono>
                                    APPLICATION ARCHITECTURE
                                </Text>
                                <Text variant="overline" tone="tertiary" mono>
                                    OVERVIEW / 01
                                </Text>
                            </div>

                            <button
                                type="button"
                                onClick={() => showcase_controller.open("overview")}
                                className="group w-full cursor-pointer rounded-2xl border border-ui-border p-5 text-center transition-colors hover:bg-ui-fill-faint"
                            >
                                <Workflow size={19} className="mx-auto text-ui-label" />
                                <Text as="div" variant="headline" className="mt-3 text-sm">
                                    Application UI
                                </Text>
                                <Text as="div" variant="footnote" tone="secondary" className="mt-1">
                                    React · Views · Blocks
                                </Text>
                                <div className="mt-3 flex justify-center">
                                    <Badge tone="subtle" shape="pill" mono className="gap-1">
                                        <span>OPEN WORKBENCH</span>
                                        <ArrowUpRight size={11} />
                                    </Badge>
                                </div>
                            </button>

                            <div className="mx-auto h-8 w-px bg-ui-border-strong" />

                            <div className="rounded-2xl border border-ui-border bg-ui-fill-faint p-5 text-center">
                                <Text as="div" variant="headline" className="text-sm">
                                    Controllers
                                </Text>
                                <Text as="div" variant="footnote" tone="secondary" className="mt-1">
                                    State · Events · Business logic
                                </Text>
                                <div className="mt-3 flex justify-center">
                                    <Badge tone="subtle" shape="pill" mono>
                                        SINGLE SOURCE OF TRUTH
                                    </Badge>
                                </div>
                            </div>

                            <div className="mx-auto h-8 w-px bg-ui-border-strong" />

                            <div className="grid grid-cols-2 gap-3">
                                <div className="rounded-2xl border border-ui-border p-4 text-center">
                                    <Globe2 size={17} className="mx-auto text-ui-label" />
                                    <Text as="div" variant="caption" weight="semibold" className="mt-2">
                                        Web runtime
                                    </Text>
                                    <Text as="div" variant="footnote" tone="tertiary" className="mt-1">
                                        Browser · PWA
                                    </Text>
                                </div>
                                <div className="rounded-2xl border border-ui-border p-4 text-center">
                                    <Monitor size={17} className="mx-auto text-ui-label" />
                                    <Text as="div" variant="caption" weight="semibold" className="mt-2">
                                        Native bridge
                                    </Text>
                                    <Text as="div" variant="footnote" tone="tertiary" className="mt-1">
                                        Tauri · Rust
                                    </Text>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="components" className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
                    <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
                        <div>
                            <Text as="div" variant="overline" tone="tertiary" mono className="tracking-[.2em]">
                                03 / BUILT-IN UI SHOWCASE
                            </Text>
                            <h2 className="mt-5 text-4xl font-semibold tracking-[-.055em] sm:text-5xl">
                                Real primitives.
                                <br />
                                Live workbench.
                            </h2>
                        </div>
                        <div className="flex flex-col items-start gap-4 md:items-end">
                            <Text as="p" variant="body" tone="secondary" className="max-w-sm leading-6 md:text-right">
                                Inspect every built-in overlay, control, container, and native bridge capability in an
                                interactive full-screen playground.
                            </Text>
                            <Button
                                variant="secondary"
                                size="sm"
                                shape="pill"
                                onClick={() => showcase_controller.open("overview")}
                                className="h-9 px-4"
                            >
                                <span>Open full showcase</span>
                                <ArrowUpRight size={14} />
                            </Button>
                        </div>
                    </div>

                    <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {SHOWCASE_SECTIONS.map(({ id, number, title, summary, tag, Icon }) => (
                            <button
                                key={id}
                                type="button"
                                onClick={() => showcase_controller.open(id)}
                                className="group flex min-h-55 cursor-pointer flex-col justify-between rounded-3xl border border-ui-border bg-ui-fill-faint p-6 text-left transition-colors hover:bg-ui-fill-subtle"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex size-10 items-center justify-center rounded-2xl border border-ui-border bg-background text-ui-label">
                                        <Icon size={18} />
                                    </div>
                                    <Badge tone="subtle" shape="pill" mono>
                                        {tag}
                                    </Badge>
                                </div>

                                <div className="mt-8">
                                    <Text as="div" variant="overline" tone="tertiary" mono>
                                        /{number}
                                    </Text>
                                    <div className="mt-2 flex items-center justify-between gap-2">
                                        <Text as="h3" variant="headline">
                                            {title}
                                        </Text>
                                        <ArrowUpRight
                                            size={15}
                                            className="shrink-0 text-ui-label-tertiary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ui-label"
                                        />
                                    </div>
                                    <Text as="p" variant="caption" tone="secondary" className="mt-2 leading-5">
                                        {summary}
                                    </Text>
                                </div>
                            </button>
                        ))}
                    </div>
                </section>

                <section className="border-t border-ui-separator">
                    <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
                        <Text as="div" variant="overline" tone="tertiary" mono className="tracking-[.2em]">
                            04 / DESIGN PRINCIPLES
                        </Text>
                        <div className="mt-5 grid gap-12 md:grid-cols-3 md:gap-8">
                            {PRINCIPLES.map(([n, title, desc]) => (
                                <article key={n} className="border-t border-ui-border pt-5">
                                    <Text variant="overline" tone="tertiary" mono>
                                        {n}
                                    </Text>
                                    <Text as="h3" variant="title" className="mt-9 text-xl">
                                        {title}
                                    </Text>
                                    <Text as="p" variant="callout" tone="secondary" className="mt-3 max-w-sm leading-6">
                                        {desc}
                                    </Text>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="start" className="border-t border-ui-separator">
                    <div className="mx-auto grid max-w-7xl gap-12 px-6 py-24 lg:grid-cols-[1fr_.8fr] lg:items-center lg:px-10 lg:py-28">
                        <div>
                            <Text as="div" variant="overline" tone="tertiary" mono className="tracking-[.2em]">
                                05 / GET STARTED
                            </Text>
                            <h2 className="mt-5 text-4xl font-semibold tracking-[-.055em] sm:text-5xl">
                                Start with an idea.
                                <br />
                                Ship an application.
                            </h2>
                            <Text as="p" variant="body" tone="secondary" className="mt-6 max-w-md leading-7">
                                Create a new Prisme project and start building with the tools you already know.
                            </Text>
                        </div>

                        <div className="overflow-hidden rounded-3xl border border-ui-border bg-ui-fill-faint">
                            <div className="flex items-center justify-between border-b border-ui-separator px-5 py-4">
                                <span className="flex items-center gap-2 text-xs font-medium text-ui-label">
                                    <Code2 size={14} /> Terminal
                                </span>
                                <Badge tone="subtle" shape="pill" mono>
                                    QUICK START
                                </Badge>
                            </div>

                            <div className="space-y-5 p-5 sm:p-7">
                                {QUICK_START_COMMANDS.map(({ id, step, command }) => {
                                    const is_copied = copied_command_id === id
                                    return (
                                        <div key={id}>
                                            <Text as="div" variant="overline" tone="tertiary" mono className="mb-2">
                                                {step}
                                            </Text>
                                            <div className="flex items-center justify-between gap-3 rounded-2xl border border-ui-border bg-background px-4 py-2.5">
                                                <code className="truncate font-mono text-xs text-ui-label">
                                                    $ {command}
                                                </code>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    shape="pill"
                                                    onClick={() => void copy_command(id, command)}
                                                    aria-label={`Copy ${command}`}
                                                >
                                                    {is_copied ? <Check size={14} /> : <Copy size={14} />}
                                                </Button>
                                            </div>
                                        </div>
                                    )
                                })}

                                <div className="flex items-center justify-between border-t border-ui-separator pt-5">
                                    <Text variant="footnote" tone="tertiary">
                                        Your app starts here.
                                    </Text>
                                    <a
                                        href="https://github.com/CyberVy/prisme"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 text-xs font-medium text-ui-label hover:opacity-75"
                                    >
                                        <span>GitHub</span>
                                        <ArrowUpRight size={14} />
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-ui-separator">
                <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 py-7 sm:flex-row sm:items-center lg:px-10">
                    <a href="#top" className="text-xs font-semibold text-ui-label-secondary hover:text-ui-label">
                        prisme.
                    </a>
                    <div className="flex items-center gap-4">
                        <Text variant="footnote" tone="tertiary">
                            Build once. Reach everywhere.
                        </Text>
                        <Button
                            variant="ghost"
                            size="xs"
                            shape="pill"
                            onClick={() => showcase_controller.open("overview")}
                        >
                            UI Showcase
                        </Button>
                    </div>
                    <Text variant="footnote" tone="tertiary" mono>
                        © {new Date().getFullYear()} PRISME
                    </Text>
                </div>
            </footer>
        </div>
    )
}

export { LandingPage }
