"use client"

import { useRef, useState } from "react"
import { Badge, Button, ListIndex, PullToRefresh, Sortable, Swipeout, Text } from "@/components"
import { showcase_controller } from "@/core/controllers"
import { StageCanvas, StageControls } from "../ShowcaseLayout"

import type { UIEvent } from "react"
import type { SortableItem } from "@/components"

type SwipeRow = {
    id: string
    title: string
    subtitle: string
}

type SortableRow = SortableItem & {
    title: string
}

const SWIPE_ROWS: SwipeRow[] = [
    { id: "morning", title: "Morning", subtitle: "12 tracks" },
    { id: "noon", title: "Noon", subtitle: "9 tracks" },
    { id: "night", title: "Night", subtitle: "8 tracks" }
]

const SORTABLE_ROWS: SortableRow[] = [
    { id: "morning", title: "Morning" },
    { id: "afternoon", title: "Afternoon" },
    { id: "evening", title: "Evening" },
    { id: "night", title: "Night" }
]

const INDEX_GROUPS = [
    { letter: "A", names: ["Atlas", "Amber", "April"] },
    { letter: "B", names: ["Birch", "Bloom", "Brook"] },
    { letter: "C", names: ["Cedar", "Cinder", "Cloud"] },
    { letter: "D", names: ["Dawn", "Delta", "Drift"] },
    { letter: "E", names: ["Echo", "Ember", "Estate"] },
    { letter: "F", names: ["Fern", "Field", "Flint"] },
    { letter: "G", names: ["Gale", "Glass", "Grove"] },
    { letter: "H", names: ["Harbor", "Hazel", "Hearth"] }
]

const INDEX_LETTERS = INDEX_GROUPS.map((group) => group.letter)

const REFRESH_ROWS = Array.from({ length: 14 }, (_, index) => `Track ${index + 1}`)

function SwipeoutDemo() {
    const [rows, set_rows] = useState(SWIPE_ROWS)

    const remove_row = (row_id: string) => {
        set_rows((current) => current.filter((row) => row.id !== row_id))
        showcase_controller.log("Swipeout", "delete", row_id)
    }

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-ui-border bg-background">
                    {rows.length === 0 ? (
                        <Text as="div" variant="body" tone="secondary" className="px-4 py-6 text-center">
                            None
                        </Text>
                    ) : (
                        rows.map((row) => (
                            <Swipeout
                                key={row.id}
                                className="border-b border-ui-separator last:border-b-0"
                                leading={[
                                    {
                                        key: "pin",
                                        label: "Pin",
                                        on_click: () => showcase_controller.log("Swipeout", "pin", row.id)
                                    }
                                ]}
                                trailing={[
                                    {
                                        key: "share",
                                        label: "Share",
                                        on_click: () => showcase_controller.log("Swipeout", "share", row.id)
                                    },
                                    {
                                        key: "delete",
                                        label: "Delete",
                                        tone: "destructive",
                                        on_click: () => remove_row(row.id)
                                    }
                                ]}
                            >
                                <div className="flex min-h-14 flex-col justify-center px-4 py-3">
                                    <Text as="div" variant="body" weight="medium">
                                        {row.title}
                                    </Text>
                                    <Text as="div" variant="caption" tone="secondary">
                                        {row.subtitle}
                                    </Text>
                                </div>
                            </Swipeout>
                        ))
                    )}
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {rows.length}
                    </Badge>
                }
            >
                <Text variant="caption" tone="secondary">
                    {rows.map((row) => row.title).join(", ") || "None"}
                </Text>
            </StageControls>
        </div>
    )
}

function SortableDemo() {
    const [rows, set_rows] = useState(SORTABLE_ROWS)
    const order_label = rows.map((row) => row.title).join(", ")

    const reorder_rows = (ids: string[]) => {
        set_rows((current) => {
            const by_id = new Map(current.map((row) => [row.id, row]))
            return ids.flatMap((id) => {
                const row = by_id.get(id)
                return row ? [row] : []
            })
        })
        showcase_controller.log("Sortable", "reorder", ids.join(","))
    }

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="w-full max-w-sm">
                    <Sortable
                        items={rows}
                        on_reorder={reorder_rows}
                        render_item={(row) => (
                            <div className="flex min-h-12 items-center pr-3">
                                <Text as="div" variant="body" weight="medium">
                                    {row.title}
                                </Text>
                            </div>
                        )}
                    />
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {rows.length}
                    </Badge>
                }
            >
                <Text variant="caption" tone="secondary">
                    {order_label}
                </Text>
            </StageControls>
        </div>
    )
}

function ListIndexDemo() {
    const [active, set_active] = useState(INDEX_LETTERS[0] ?? "A")
    const list_ref = useRef<HTMLDivElement>(null)
    const section_refs = useRef(new Map<string, HTMLElement>())

    const select_letter = (letter: string) => {
        set_active(letter)
        const container = list_ref.current
        const section = section_refs.current.get(letter)
        if (!container || !section) return
        const top = section.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop
        container.scrollTo({ top })
        showcase_controller.log("ListIndex", "select", letter)
    }

    const handle_scroll = (event: UIEvent<HTMLDivElement>) => {
        const root = event.currentTarget
        const root_top = root.getBoundingClientRect().top
        let current = INDEX_LETTERS[0] ?? "A"
        for (const group of INDEX_GROUPS) {
            const section = section_refs.current.get(group.letter)
            if (!section) continue
            if (section.getBoundingClientRect().top - root_top <= 8) current = group.letter
        }
        set_active((previous) => (previous === current ? previous : current))
    }

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas min_height="tall">
                <div className="flex h-72 w-full max-w-sm overflow-hidden rounded-2xl border border-ui-border bg-background">
                    <div ref={list_ref} className="min-w-0 flex-1 overflow-y-auto" onScroll={handle_scroll}>
                        {INDEX_GROUPS.map((group) => (
                            <section
                                key={group.letter}
                                data-index={group.letter}
                                ref={(node) => {
                                    if (node) section_refs.current.set(group.letter, node)
                                    else section_refs.current.delete(group.letter)
                                }}
                            >
                                <Text
                                    as="div"
                                    variant="caption"
                                    weight="semibold"
                                    tone="secondary"
                                    className="px-3 pt-3 pb-1 uppercase"
                                >
                                    {group.letter}
                                </Text>
                                {group.names.map((name) => (
                                    <Text key={name} as="div" variant="body" className="px-3 py-2.5">
                                        {name}
                                    </Text>
                                ))}
                            </section>
                        ))}
                        <div className="h-48 shrink-0" aria-hidden="true" />
                    </div>
                    <ListIndex
                        indexes={INDEX_LETTERS}
                        active={active}
                        on_select={select_letter}
                        className="h-full border-l border-ui-separator"
                    />
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {active}
                    </Badge>
                }
            >
                <Text variant="caption" tone="secondary">
                    {active}
                </Text>
            </StageControls>
        </div>
    )
}

function PullToRefreshDemo() {
    const [refreshing, set_refreshing] = useState(false)

    const start_refresh = () => {
        set_refreshing(true)
        showcase_controller.log("PullToRefresh", "refresh", "start")
    }

    const finish_refresh = () => {
        set_refreshing(false)
        showcase_controller.log("PullToRefresh", "refresh", "finish")
    }

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas min_height="tall">
                <div className="relative h-72 w-full max-w-sm overflow-hidden rounded-2xl border border-ui-border bg-background">
                    <PullToRefresh className="h-full" refreshing={refreshing} on_refresh={start_refresh}>
                        {REFRESH_ROWS.map((title) => (
                            <Text
                                key={title}
                                as="div"
                                variant="body"
                                className="border-b border-ui-separator px-4 py-3 last:border-b-0"
                            >
                                {title}
                            </Text>
                        ))}
                    </PullToRefresh>
                    {refreshing && (
                        <div className="absolute inset-x-0 top-0 z-2 flex h-10 items-center justify-end px-2">
                            <Button variant="secondary" size="xs" onClick={finish_refresh}>
                                Done
                            </Button>
                        </div>
                    )}
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {refreshing ? "refreshing" : "idle"}
                    </Badge>
                }
            >
                <Text variant="caption" tone="secondary">
                    {refreshing ? "Refreshing" : "Idle"}
                </Text>
            </StageControls>
        </div>
    )
}

export { ListIndexDemo, PullToRefreshDemo, SortableDemo, SwipeoutDemo }
