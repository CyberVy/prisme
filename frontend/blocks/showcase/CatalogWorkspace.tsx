"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, Monitor, Search, Smartphone, X } from "lucide-react"
import { Badge, Button, EmptyState, ListRow, SectionHeader, Text, TextField } from "@/components"
import { useController, useMediaQuery } from "@/components/hooks"
import { join_classes } from "@/components/utils"
import { INITIAL_SHOWCASE_STATE, showcase_controller } from "@/core/controllers"
import { CATALOG_TAB_META, get_tab_demos, group_demos } from "./catalog_registry"
import { ShowcaseEventButton, ShowcaseExitButton } from "./ShowcaseLayout"

import type { ShowcaseCatalogTabId } from "@/core/controllers"
import type { ShowcaseDemoEntry } from "./catalog_registry"

export type CatalogWorkspaceProps = {
    tab: ShowcaseCatalogTabId
}

/**
 * Responsive Master-Detail component catalog:
 * - Desktop (>=1024px): Sticky component directory sidebar + full-space dedicated stage canvas.
 * - Mobile/Tablet (<1024px): Clean grouped catalog list that launches each component in MobileStageSheet.
 */
function CatalogWorkspace({ tab }: CatalogWorkspaceProps) {
    const is_desktop = useMediaQuery("(min-width: 1024px)", false)
    const [search_query, set_search_query] = useState("")

    const toolbar_layout = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.toolbar_layout,
        server_snapshot: INITIAL_SHOWCASE_STATE.toolbar_layout
    })
    const selected_demo_id = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.selected_demo_by_tab[tab],
        server_snapshot: INITIAL_SHOWCASE_STATE.selected_demo_by_tab[tab]
    })
    const stage_viewport_mode = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.stage_viewport_mode,
        server_snapshot: INITIAL_SHOWCASE_STATE.stage_viewport_mode
    })

    const meta = CATALOG_TAB_META[tab]
    const all_demos = get_tab_demos(tab)
    const normalized_query = search_query.trim().toLowerCase()
    const filtered_demos = normalized_query
        ? all_demos.filter(
              (entry) =>
                  entry.title.toLowerCase().includes(normalized_query) ||
                  entry.summary.toLowerCase().includes(normalized_query) ||
                  entry.group.toLowerCase().includes(normalized_query) ||
                  (entry.tag?.toLowerCase().includes(normalized_query) ?? false)
          )
        : all_demos
    const grouped_demos = group_demos(filtered_demos)

    const active_demo: ShowcaseDemoEntry = all_demos.find((entry) => entry.id === selected_demo_id) ?? all_demos[0]
    const active_index = all_demos.findIndex((entry) => entry.id === active_demo.id)
    const prev_demo = active_index > 0 ? all_demos[active_index - 1] : null
    const next_demo = active_index >= 0 && active_index < all_demos.length - 1 ? all_demos[active_index + 1] : null

    const is_top_toolbar = toolbar_layout === "top-floating"

    if (is_desktop) {
        return (
            <div className="flex min-h-screen w-full bg-background text-foreground">
                {/* Left Directory Rail */}
                <aside
                    className={join_classes(
                        "sticky top-0 flex h-screen w-72 shrink-0 flex-col border-r border-ui-separator bg-ui-fill-faint xl:w-80",
                        is_top_toolbar
                            ? "pt-[calc(3.5rem+var(--ui-top-clearance))] pb-6"
                            : "pt-[calc(1.25rem+var(--ui-top-clearance))] pb-24"
                    )}
                >
                    <div className="flex flex-col gap-3 px-4 pb-4">
                        <div className="flex items-center justify-between gap-2">
                            <ShowcaseExitButton />
                            <Badge tone="subtle" shape="pill" mono>
                                {all_demos.length}
                            </Badge>
                        </div>

                        <div>
                            <Text as="div" variant="overline" tone="tertiary" mono>
                                {meta.eyebrow}
                            </Text>
                            <Text as="h1" variant="headline" className="mt-1">
                                {meta.title}
                            </Text>
                        </div>

                        {all_demos.length > 7 && (
                            <TextField
                                shape="pill"
                                value={search_query}
                                on_change={set_search_query}
                                placeholder="Filter components..."
                                icon={<Search size={14} />}
                                clear_label="Clear filter"
                                clear_icon={<X size={13} />}
                            />
                        )}
                    </div>

                    <nav aria-label={`${meta.title} components`} className="min-h-0 flex-1 overflow-y-auto px-3 pb-6">
                        {grouped_demos.length === 0 ? (
                            <div className="px-2 py-10 text-center">
                                <Text variant="caption" tone="tertiary">
                                    No matching components
                                </Text>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-5">
                                {grouped_demos.map((section) => (
                                    <div key={section.group} className="flex flex-col gap-1">
                                        <Text as="div" variant="overline" tone="tertiary" mono className="px-2.5 pb-1">
                                            {section.group}
                                        </Text>
                                        {section.items.map((entry) => {
                                            const Icon = entry.icon
                                            const is_active = entry.id === active_demo.id
                                            return (
                                                <button
                                                    key={entry.id}
                                                    type="button"
                                                    onClick={() =>
                                                        showcase_controller.select_demo(tab, entry.id, false)
                                                    }
                                                    className={join_classes(
                                                        "flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors",
                                                        is_active
                                                            ? "bg-ui-fill-solid text-ui-label-inverse"
                                                            : "text-ui-label hover:bg-ui-fill-subtle"
                                                    )}
                                                >
                                                    <Icon
                                                        size={15}
                                                        className={
                                                            is_active
                                                                ? "shrink-0 text-ui-label-inverse"
                                                                : "shrink-0 text-ui-label-secondary"
                                                        }
                                                    />
                                                    <span className="min-w-0 flex-1 truncate text-sm font-medium">
                                                        {entry.title}
                                                    </span>
                                                    {entry.tag && (
                                                        <span
                                                            className={join_classes(
                                                                "shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-medium",
                                                                is_active
                                                                    ? "bg-background/20 text-ui-label-inverse"
                                                                    : "bg-ui-fill-subtle text-ui-label-tertiary"
                                                            )}
                                                        >
                                                            {entry.tag}
                                                        </span>
                                                    )}
                                                </button>
                                            )
                                        })}
                                    </div>
                                ))}
                            </div>
                        )}
                    </nav>
                </aside>

                {/* Right Dedicated Stage */}
                <main
                    className={join_classes(
                        "flex min-h-screen min-w-0 flex-1 flex-col",
                        is_top_toolbar
                            ? "pt-[calc(3.5rem+var(--ui-top-clearance))] pb-16"
                            : "pt-[calc(1.25rem+var(--ui-top-clearance))] pb-28"
                    )}
                >
                    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 xl:px-10">
                        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-ui-separator pb-5">
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <Text as="div" variant="overline" tone="tertiary" mono>
                                        {active_demo.group}
                                    </Text>
                                    {active_demo.tag && (
                                        <Badge tone="subtle" shape="pill" mono>
                                            {active_demo.tag}
                                        </Badge>
                                    )}
                                    <Text as="span" variant="footnote" tone="tertiary" mono>
                                        {active_index + 1} / {all_demos.length}
                                    </Text>
                                </div>
                                <Text as="h2" variant="title" className="mt-1 text-2xl sm:text-3xl">
                                    {active_demo.title}
                                </Text>
                                <Text as="p" variant="caption" tone="secondary" className="mt-1 max-w-2xl">
                                    {active_demo.summary}
                                </Text>
                            </div>

                            <div className="flex shrink-0 flex-wrap items-center gap-3">
                                {active_demo.layout === "canvas" && (
                                    <div className="inline-flex items-center rounded-full border border-ui-border bg-ui-fill-faint p-0.5">
                                        <button
                                            type="button"
                                            aria-label="Full width canvas"
                                            onClick={() => showcase_controller.set_stage_viewport_mode("full")}
                                            className={join_classes(
                                                "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                                                stage_viewport_mode === "full"
                                                    ? "bg-ui-fill-solid text-ui-label-inverse"
                                                    : "text-ui-label-secondary hover:text-ui-label"
                                            )}
                                        >
                                            <Monitor size={12} />
                                            <span>Full</span>
                                        </button>
                                        <button
                                            type="button"
                                            aria-label="Mobile 390px frame preview"
                                            onClick={() => showcase_controller.set_stage_viewport_mode("mobile")}
                                            className={join_classes(
                                                "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                                                stage_viewport_mode === "mobile"
                                                    ? "bg-ui-fill-solid text-ui-label-inverse"
                                                    : "text-ui-label-secondary hover:text-ui-label"
                                            )}
                                        >
                                            <Smartphone size={12} />
                                            <span>390px</span>
                                        </button>
                                    </div>
                                )}

                                <div className="inline-flex items-center gap-1">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        shape="pill"
                                        aria-label="Previous component"
                                        disabled={!prev_demo}
                                        onClick={() => {
                                            if (prev_demo) showcase_controller.select_demo(tab, prev_demo.id, false)
                                        }}
                                    >
                                        <ChevronLeft size={15} />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        shape="pill"
                                        aria-label="Next component"
                                        disabled={!next_demo}
                                        onClick={() => {
                                            if (next_demo) showcase_controller.select_demo(tab, next_demo.id, false)
                                        }}
                                    >
                                        <ChevronRight size={15} />
                                    </Button>
                                </div>

                                <ShowcaseEventButton />
                            </div>
                        </header>

                        <div
                            key={active_demo.id}
                            className={join_classes(
                                "flex w-full flex-col",
                                active_demo.layout === "viewport" && "h-[calc(100vh-15rem)] min-h-[520px]"
                            )}
                        >
                            {active_demo.render()}
                        </div>
                    </div>
                </main>
            </div>
        )
    }

    // Mobile & Tablet Catalog Index
    return (
        <div
            className={join_classes(
                "min-h-screen w-full bg-background text-foreground",
                is_top_toolbar
                    ? "pt-[calc(4rem+var(--ui-top-clearance))] pb-16"
                    : "pt-[calc(1.25rem+var(--ui-top-clearance))] pb-28"
            )}
        >
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 sm:px-6">
                <header className="flex flex-col gap-4 border-b border-ui-separator pb-5 pt-1">
                    <div className="flex items-center justify-between gap-3">
                        <ShowcaseExitButton />
                        <ShowcaseEventButton compact={true} />
                    </div>
                    <div className="min-w-0">
                        <Text as="div" variant="overline" tone="tertiary" mono>
                            {meta.eyebrow}
                        </Text>
                        <div className="mt-1 flex items-center gap-2.5">
                            <Text as="h1" variant="title" className="text-2xl">
                                {meta.title}
                            </Text>
                            <Badge tone="subtle" shape="pill" mono>
                                {all_demos.length}
                            </Badge>
                        </div>
                        <Text as="p" variant="caption" tone="secondary" className="mt-1">
                            {meta.description}
                        </Text>
                    </div>
                </header>

                {all_demos.length > 7 && (
                    <TextField
                        shape="pill"
                        value={search_query}
                        on_change={set_search_query}
                        placeholder="Search components..."
                        icon={<Search size={15} />}
                        clear_label="Clear search"
                        clear_icon={<X size={14} />}
                    />
                )}

                {grouped_demos.length === 0 ? (
                    <EmptyState
                        size="inline"
                        icon={<Search size={24} />}
                        title="No components found"
                        description="Try a different keyword or clear the search filter."
                        action={
                            <Button variant="secondary" size="sm" shape="pill" onClick={() => set_search_query("")}>
                                Clear Search
                            </Button>
                        }
                    />
                ) : (
                    <div className="flex flex-col gap-7">
                        {grouped_demos.map((section) => (
                            <section key={section.group} className="flex flex-col gap-2.5">
                                <SectionHeader title={section.group} count={section.items.length} />
                                <div className="flex flex-col divide-y divide-ui-separator overflow-hidden rounded-3xl border border-ui-border bg-ui-fill-faint p-1.5">
                                    {section.items.map((entry) => {
                                        const Icon = entry.icon
                                        return (
                                            <ListRow
                                                key={entry.id}
                                                size="md"
                                                variant="plain"
                                                leading={
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-ui-border bg-background text-ui-label-secondary">
                                                        <Icon size={16} />
                                                    </div>
                                                }
                                                title={entry.title}
                                                subtitle={entry.summary}
                                                trailing={
                                                    <div className="flex items-center gap-2">
                                                        {entry.tag && (
                                                            <Badge tone="subtle" shape="pill" mono>
                                                                {entry.tag}
                                                            </Badge>
                                                        )}
                                                        <ChevronRight size={15} className="text-ui-label-tertiary" />
                                                    </div>
                                                }
                                                on_click={() => showcase_controller.select_demo(tab, entry.id, true)}
                                            />
                                        )
                                    })}
                                </div>
                            </section>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export { CatalogWorkspace }
