"use client"

import { useRef, useState } from "react"
import { ArrowDown, Box, Layers, RefreshCw } from "lucide-react"
import {
    Badge,
    Button,
    button_effects,
    Card,
    HorizontalScroller,
    Image,
    LazyContainer,
    ListRow,
    ListRowSkeleton,
    ScrollSentry,
    Switch,
    Text,
    ScreenSwitcher,
    VirtualGrid
} from "@/components"
import { showcase_controller } from "@/core/controllers"
import { StageCanvas, StageControlRow, StageControls } from "../ShowcaseLayout"

import type { ScreenSwitcherItem, VirtualGridHandle } from "@/components"

const RAIL_ITEMS = [
    { id: "rail-1", title: "Monochrome Surface", subtitle: "Card · Video 16:9", meta: "01 / 08" },
    { id: "rail-2", title: "Native Bridge", subtitle: "Card · Video 16:9", meta: "02 / 08" },
    { id: "rail-3", title: "Gesture Isolation", subtitle: "Card · Video 16:9", meta: "03 / 08" },
    { id: "rail-4", title: "Scroll Memory", subtitle: "Card · Video 16:9", meta: "04 / 08" },
    { id: "rail-5", title: "Zero Effect Blocks", subtitle: "Card · Video 16:9", meta: "05 / 08" },
    { id: "rail-6", title: "Safe Area Layout", subtitle: "Card · Video 16:9", meta: "06 / 08" },
    { id: "rail-7", title: "Hardware Motion", subtitle: "Card · Video 16:9", meta: "07 / 08" },
    { id: "rail-8", title: "Windowed Lists", subtitle: "Card · Video 16:9", meta: "08 / 08" }
]

/** Full-width horizontal rail stage for testing touch swipe isolation. */
function HorizontalScrollerDemo() {
    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="flex flex-col gap-4">
                    <Text variant="caption" tone="secondary">
                        Swipe horizontally across this rail on touch devices or trackpad to verify propagation stops
                        before reaching any parent ScreenSwitcher.
                    </Text>
                    <HorizontalScroller className="gap-4 pb-2">
                        {RAIL_ITEMS.map((item) => (
                            <div key={item.id} className="w-64 shrink-0">
                                <Card
                                    aspect="video"
                                    media={
                                        <Image
                                            fallback_title={item.title}
                                            alt={item.title}
                                            className="h-full w-full object-cover"
                                        />
                                    }
                                    title={item.title}
                                    subtitle={item.subtitle}
                                    meta={item.meta}
                                    on_click={() =>
                                        showcase_controller.log("HorizontalScroller", "card_click", item.id)
                                    }
                                />
                            </div>
                        ))}
                    </HorizontalScroller>
                </div>
            </StageCanvas>
        </div>
    )
}

const NESTED_SCREENS: ScreenSwitcherItem<"alpha" | "beta" | "gamma">[] = [
    {
        id: "alpha",
        label: "Alpha",
        content: (
            <div className="flex min-h-[240px] flex-col justify-center rounded-3xl border border-ui-border bg-background p-8">
                <Badge tone="subtle" shape="pill" mono className="self-start">
                    PANEL 01 / ALPHA
                </Badge>
                <Text as="div" variant="title" className="mt-3">
                    Nested Screen: Alpha
                </Text>
                <Text as="p" variant="body" tone="secondary" className="mt-2 max-w-lg">
                    Swipe horizontally on this card or tap the top-floating capsule to switch nested tabs without
                    triggering the root switcher.
                </Text>
            </div>
        )
    },
    {
        id: "beta",
        label: "Beta",
        content: (
            <div className="flex min-h-[240px] flex-col justify-center rounded-3xl border border-ui-border bg-background p-8">
                <Badge tone="subtle" shape="pill" mono className="self-start">
                    PANEL 02 / BETA
                </Badge>
                <Text as="div" variant="title" className="mt-3">
                    Nested Screen: Beta
                </Text>
                <Text as="p" variant="body" tone="secondary" className="mt-2 max-w-lg">
                    Verifies ScreenSwitcherController transition lock and nested top-floating toolbar coordination.
                </Text>
            </div>
        )
    },
    {
        id: "gamma",
        label: "Gamma",
        content: (
            <div className="flex min-h-[240px] flex-col justify-center rounded-3xl border border-ui-border bg-background p-8">
                <Badge tone="subtle" shape="pill" mono className="self-start">
                    PANEL 03 / GAMMA
                </Badge>
                <Text as="div" variant="title" className="mt-3">
                    Nested Screen: Gamma
                </Text>
                <Text as="p" variant="body" tone="secondary" className="mt-2 max-w-lg">
                    Keep-alive panel preserving local DOM subtree while switching across sibling panels.
                </Text>
            </div>
        )
    }
]

/** Dedicated nested ScreenSwitcher stage with mount control to avoid colliding with root top toolbar when idle. */
function NestedScreenSwitcherDemo() {
    const [nested_switcher_mounted, set_nested_switcher_mounted] = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch" min_height="tall">
                {nested_switcher_mounted ? (
                    <ScreenSwitcher
                        id="nested-demo-switcher"
                        screens={NESTED_SCREENS}
                        default_active_screen_id="alpha"
                        toolbar_layout="top-floating"
                        keep_alive_default={true}
                        className="min-h-0!"
                        on_screen_change={(screen_id) =>
                            showcase_controller.log("NestedScreenSwitcher", "screen_change", screen_id)
                        }
                    />
                ) : (
                    <div className="flex min-h-[240px] flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-ui-border bg-background p-8 text-center">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-ui-border bg-ui-fill-faint text-ui-label-secondary">
                            <Layers size={20} />
                        </div>
                        <div>
                            <Text as="div" variant="headline">
                                Nested Top-Floating ScreenSwitcher
                            </Text>
                            <Text as="p" variant="caption" tone="secondary" className="mt-1 max-w-md">
                                Mount the child ScreenSwitcher to activate its top-floating capsule and test horizontal
                                swipe mutual exclusion against the root shell.
                            </Text>
                        </div>
                        <Button
                            variant="primary"
                            size="sm"
                            shape="pill"
                            onClick={() => {
                                set_nested_switcher_mounted(true)
                                showcase_controller.log("NestedScreenSwitcher", "mount")
                            }}
                        >
                            Mount Child Switcher
                        </Button>
                    </div>
                )}
            </StageCanvas>

            <StageControls>
                <StageControlRow
                    label="Mount Nested Switcher"
                    description="Activates top-floating capsule toolbar for this embedded ScreenSwitcher"
                >
                    <Switch
                        checked={nested_switcher_mounted}
                        on_change={(next) => {
                            set_nested_switcher_mounted(next)
                            showcase_controller.log("NestedScreenSwitcher", next ? "mount" : "unmount")
                        }}
                    />
                </StageControlRow>
            </StageControls>
        </div>
    )
}

const VIRTUAL_ITEMS = Array.from({ length: 240 }, (_, index) => ({
    id: `virtual-${index}`,
    index,
    title: `Virtual Item #${index + 1}`,
    subtitle: `Row ${Math.floor(index / 2) + 1} · O(1) indexed windowed grid`
}))

/** Full-height VirtualGrid viewport stage with O(1) index jump toolbar. */
function VirtualGridDemo() {
    const [virtual_scroll_root, set_virtual_scroll_root] = useState<HTMLDivElement | null>(null)
    const virtual_grid_ref = useRef<VirtualGridHandle>(null)

    return (
        <div className="flex h-full min-h-[480px] flex-1 flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ui-border bg-ui-fill-faint px-4 py-3">
                <div className="flex items-center gap-2">
                    <Badge tone="solid" shape="pill" mono>
                        {VIRTUAL_ITEMS.length} ITEMS
                    </Badge>
                    <Text variant="caption" tone="secondary">
                        Jump directly to any index with O(1) scroll_to_index
                    </Text>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                    {[0, 59, 119, 239].map((index) => (
                        <Button
                            key={index}
                            variant="outline"
                            size="xs"
                            shape="pill"
                            motion="glass"
                            onClick={() => {
                                virtual_grid_ref.current?.scroll_to_index(index, {
                                    align: "start",
                                    behavior: "smooth"
                                })
                                showcase_controller.log("VirtualGrid", "scroll_to_index", `#${index + 1}`)
                            }}
                        >
                            #{index + 1}
                        </Button>
                    ))}
                </div>
            </div>

            <div
                ref={set_virtual_scroll_root}
                className="min-h-0 flex-1 overflow-y-auto rounded-3xl border border-ui-border bg-background p-4"
            >
                <VirtualGrid
                    ref={virtual_grid_ref}
                    items={VIRTUAL_ITEMS}
                    scroll_root={virtual_scroll_root}
                    estimate_row_height={68}
                    overscan_px={240}
                    grid_class_name="grid-cols-1 gap-2.5 sm:grid-cols-2"
                    get_item_key={(item) => item.id}
                    render_item={(item) => (
                        <ListRow
                            size="sm"
                            variant="filled"
                            leading={
                                <Badge tone="subtle" shape="rounded" mono>
                                    {String(item.index + 1).padStart(3, "0")}
                                </Badge>
                            }
                            title={item.title}
                            subtitle={item.subtitle}
                            on_click={() => showcase_controller.log("VirtualGrid", "item_click", item.id)}
                        />
                    )}
                />
            </div>
        </div>
    )
}

const LAZY_ITEMS = Array.from({ length: 48 }, (_, index) => ({
    id: `lazy-${index}`,
    index,
    title: `Lazy Row #${index + 1}`,
    subtitle: "Hydrates within 80px root_margin and unloads offscreen to ListRowSkeleton"
}))

/** Full-height LazyContainer scroll stage for observing IntersectionObserver mount/unload behavior. */
function LazyContainerDemo() {
    const [lazy_scroll_root, set_lazy_scroll_root] = useState<HTMLDivElement | null>(null)

    return (
        <div className="flex h-full min-h-[480px] flex-1 flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-ui-border bg-ui-fill-faint px-4 py-3">
                <Text variant="caption" tone="secondary">
                    Scroll swiftly through 48 rows to see shared IntersectionObserver hydration and skeleton fallback.
                </Text>
                <Badge tone="subtle" shape="pill" mono>
                    root_margin=80px
                </Badge>
            </div>

            <div
                ref={set_lazy_scroll_root}
                className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto rounded-3xl border border-ui-border bg-background p-4"
            >
                {LAZY_ITEMS.map((item) => (
                    <LazyContainer
                        key={item.id}
                        root={lazy_scroll_root}
                        root_margin="80px"
                        placeholder={<ListRowSkeleton size="sm" has_media={false} />}
                    >
                        <ListRow
                            size="sm"
                            variant="filled"
                            leading={<Box size={15} className="text-ui-label-secondary" />}
                            title={item.title}
                            subtitle={item.subtitle}
                        />
                    </LazyContainer>
                ))}
            </div>
        </div>
    )
}

/** Full-height ScrollSentry infinite stream stage with live trigger telemetry and reset control. */
function ScrollSentryDemo() {
    const [sentry_scroll_root, set_sentry_scroll_root] = useState<HTMLDivElement | null>(null)
    const [sentry_count, set_sentry_count] = useState(12)
    const [sentry_triggers, set_sentry_triggers] = useState(0)

    const handle_sentry_trigger = () => {
        set_sentry_triggers((prev) => prev + 1)
        set_sentry_count((prev) => {
            const next = Math.min(prev + 12, 72)
            showcase_controller.log("ScrollSentry", "trigger", `items=${next}`)
            return next
        })
    }

    return (
        <div className="flex h-full min-h-[480px] flex-1 flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ui-border bg-ui-fill-faint px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="solid" shape="pill" mono>
                        {sentry_count} / 72 LOADED
                    </Badge>
                    <Badge tone="subtle" shape="pill" mono>
                        triggers={sentry_triggers}
                    </Badge>
                </div>
                <Button
                    variant="outline"
                    size="xs"
                    shape="pill"
                    motion="glass"
                    click_effect={button_effects.spin(360)}
                    onClick={() => {
                        set_sentry_count(12)
                        set_sentry_triggers(0)
                        showcase_controller.log("ScrollSentry", "reset")
                    }}
                    className="gap-1.5"
                >
                    <RefreshCw size={12} />
                    <span>Reset Stream</span>
                </Button>
            </div>

            <div
                ref={set_sentry_scroll_root}
                className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto rounded-3xl border border-ui-border bg-background p-4"
            >
                {Array.from({ length: sentry_count }, (_, index) => (
                    <div
                        key={index}
                        className="flex items-center justify-between rounded-2xl border border-ui-border bg-ui-fill-faint px-4 py-3"
                    >
                        <Text variant="body" weight="medium">
                            Stream Entry #{index + 1}
                        </Text>
                        <Badge tone="subtle" shape="pill" mono>
                            LOADED
                        </Badge>
                    </div>
                ))}

                {sentry_count < 72 ? (
                    <div className="flex flex-col items-center gap-1 py-6 text-ui-label-tertiary">
                        <ArrowDown size={15} />
                        <Text variant="caption" tone="tertiary">
                            Scroll to bottom to fire ScrollSentry
                        </Text>
                        {sentry_scroll_root && (
                            <ScrollSentry
                                root={sentry_scroll_root}
                                root_margin={60}
                                on_trigger={handle_sentry_trigger}
                            />
                        )}
                    </div>
                ) : (
                    <Text as="div" variant="caption" tone="tertiary" align="center" className="py-6">
                        Reached end of sample stream (72 items)
                    </Text>
                )}
            </div>
        </div>
    )
}

export { HorizontalScrollerDemo, LazyContainerDemo, NestedScreenSwitcherDemo, ScrollSentryDemo, VirtualGridDemo }
