"use client"

import { ArrowLeft, Terminal } from "lucide-react"
import { Badge, Button, Text } from "@/components"
import { useController } from "@/components/hooks"
import { join_classes } from "@/components/utils"
import { INITIAL_SHOWCASE_STATE, showcase_controller } from "@/core/controllers"

import type { CSSProperties, ReactNode } from "react"

const STAGE_DOT_GRID_STYLE: CSSProperties = {
    backgroundImage: "radial-gradient(circle, var(--ui-border) 1px, transparent 1px)",
    backgroundSize: "20px 20px"
}

export type ShowcaseExitButtonProps = {
    compact?: boolean
}

/** Compact trigger to return from the component workbench to the Prisme home page. */
function ShowcaseExitButton({ compact = false }: ShowcaseExitButtonProps) {
    return (
        <Button
            variant="ghost"
            size="sm"
            shape="pill"
            onClick={() => showcase_controller.close()}
            className={compact ? "px-2.5" : "px-3"}
            aria-label="Back to Prisme home"
        >
            <ArrowLeft size={14} />
            {!compact && <span>Home</span>}
        </Button>
    )
}

export type ShowcaseEventButtonProps = {
    compact?: boolean
}

/** Compact event-log trigger showing live callback count and optional latest event preview. */
function ShowcaseEventButton({ compact = false }: ShowcaseEventButtonProps) {
    const events = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.events,
        server_snapshot: INITIAL_SHOWCASE_STATE.events
    })

    const latest_event = events[0]

    return (
        <Button
            variant="secondary"
            size="sm"
            shape="pill"
            onClick={() => showcase_controller.set_log_open(true)}
            className={compact ? "gap-2 px-2.5" : "gap-2 pr-2"}
            aria-label={`Open event log (${events.length})`}
        >
            <Terminal size={13} />
            {!compact && (
                <span className="hidden max-w-44 truncate sm:inline">
                    {latest_event ? `${latest_event.source}: ${latest_event.action}` : "Events"}
                </span>
            )}
            <Badge tone="solid" shape="pill" mono>
                {events.length}
            </Badge>
        </Button>
    )
}

export type ShowcasePageProps = {
    eyebrow: string
    title: string
    description: string
    children: ReactNode
}

/** Shared scrollable page frame for standalone pages (such as Overview) with safe floating toolbar insets. */
function ShowcasePage({ eyebrow, title, description, children }: ShowcasePageProps) {
    const toolbar_layout = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.toolbar_layout,
        server_snapshot: INITIAL_SHOWCASE_STATE.toolbar_layout
    })

    const is_top_toolbar = toolbar_layout === "top-floating"

    return (
        <div
            className={join_classes(
                "min-h-screen w-full bg-background text-foreground",
                is_top_toolbar
                    ? "pt-[calc(4rem+var(--ui-top-clearance))] pb-16"
                    : "pt-[calc(1.25rem+var(--ui-top-clearance))] pb-28"
            )}
        >
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 sm:px-6 lg:px-8">
                <header className="flex flex-col gap-4 border-b border-ui-separator pb-6 pt-1">
                    <div className="flex items-center justify-between gap-3">
                        <ShowcaseExitButton />
                        <ShowcaseEventButton />
                    </div>
                    <div className="min-w-0">
                        <Text as="div" variant="overline" tone="tertiary" mono>
                            {eyebrow}
                        </Text>
                        <Text as="h1" variant="title" className="mt-1 text-2xl sm:text-3xl">
                            {title}
                        </Text>
                        <Text as="p" variant="caption" tone="secondary" className="mt-1.5 max-w-2xl">
                            {description}
                        </Text>
                    </div>
                </header>

                <main className="flex flex-col gap-8">{children}</main>
            </div>
        </div>
    )
}

export type ShowcaseCardProps = {
    title: string
    description?: string
    badge?: ReactNode
    actions?: ReactNode
    children: ReactNode
    className?: string
}

/** Elevated monochrome container card used for diagnostic panels on Overview. */
function ShowcaseCard({ title, description, badge, actions, children, className }: ShowcaseCardProps) {
    return (
        <section
            className={join_classes(
                "flex flex-col gap-5 rounded-3xl border border-ui-border bg-ui-fill-faint p-5 sm:p-6",
                className
            )}
        >
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <Text as="h2" variant="headline">
                            {title}
                        </Text>
                        {badge}
                    </div>
                    {description && (
                        <Text as="p" variant="caption" tone="secondary" className="mt-1">
                            {description}
                        </Text>
                    )}
                </div>
                {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
            </div>

            {children}
        </section>
    )
}

export type StageCanvasProps = {
    children: ReactNode
    align?: "center" | "stretch"
    min_height?: "default" | "tall"
    allow_mobile_frame?: boolean
    className?: string
}

/** Spacious dedicated stage surface with subtle monochrome dot grid and optional desktop 390px preview frame. */
function StageCanvas({
    children,
    align = "center",
    min_height = "default",
    allow_mobile_frame = true,
    className
}: StageCanvasProps) {
    const viewport_mode = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.stage_viewport_mode,
        server_snapshot: INITIAL_SHOWCASE_STATE.stage_viewport_mode
    })

    const is_mobile_frame = allow_mobile_frame && viewport_mode === "mobile"

    return (
        <div
            style={STAGE_DOT_GRID_STYLE}
            className={join_classes(
                "relative flex w-full flex-col rounded-3xl border border-ui-border bg-ui-fill-faint p-6 sm:p-10",
                min_height === "tall" ? "min-h-[380px] sm:min-h-[460px]" : "min-h-[280px] sm:min-h-[360px]",
                align === "center" ? "items-center justify-center" : "items-stretch justify-center",
                className
            )}
        >
            <div
                className={join_classes(
                    "flex w-full flex-col",
                    align === "center" ? "items-center justify-center" : "items-stretch",
                    is_mobile_frame &&
                        "mx-auto max-w-[390px] rounded-[28px] border border-ui-border-hover bg-background p-5 shadow-ui-elevated"
                )}
            >
                {children}
            </div>
        </div>
    )
}

export type StageControlsProps = {
    title?: string
    badge?: ReactNode
    children: ReactNode
    className?: string
}

/** Structured props/state control deck placed cleanly outside the primary component stage. */
function StageControls({ title = "Interactive Controls", badge, children, className }: StageControlsProps) {
    return (
        <section
            className={join_classes(
                "flex flex-col gap-4 rounded-3xl border border-ui-border bg-background p-5 sm:p-6",
                className
            )}
        >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ui-separator pb-3">
                <Text as="h3" variant="overline" tone="tertiary" mono>
                    {title}
                </Text>
                {badge}
            </div>
            <div className="flex flex-col gap-4">{children}</div>
        </section>
    )
}

export type StageControlRowProps = {
    label: string
    description?: string
    children: ReactNode
}

/** Single labeled row inside StageControls for clean horizontal alignment. */
function StageControlRow({ label, description, children }: StageControlRowProps) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
                <Text as="div" variant="body" weight="medium">
                    {label}
                </Text>
                {description && (
                    <Text as="div" variant="caption" tone="secondary">
                        {description}
                    </Text>
                )}
            </div>
            <div className="flex flex-wrap items-center gap-2">{children}</div>
        </div>
    )
}

export type StageSectionProps = {
    title: string
    description?: string
    actions?: ReactNode
    children: ReactNode
}

/** Spacious secondary section below the primary stage for full variant matrices or edge-case comparisons. */
function StageSection({ title, description, actions, children }: StageSectionProps) {
    return (
        <section className="flex flex-col gap-4 pt-2">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ui-separator pb-3">
                <div>
                    <Text as="h3" variant="headline">
                        {title}
                    </Text>
                    {description && (
                        <Text as="p" variant="caption" tone="secondary" className="mt-0.5">
                            {description}
                        </Text>
                    )}
                </div>
                {actions}
            </div>
            {children}
        </section>
    )
}

export {
    ShowcaseCard,
    ShowcaseEventButton,
    ShowcaseExitButton,
    ShowcasePage,
    StageCanvas,
    StageControlRow,
    StageControls,
    StageSection
}
