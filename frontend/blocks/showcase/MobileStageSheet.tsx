"use client"

import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react"
import { Badge, Button, FullscreenSheet, Text, button_effects } from "@/components"
import { useController, useMediaQuery } from "@/components/hooks"
import { showcase_controller } from "@/core/controllers"
import { find_demo_by_id, get_tab_demos } from "./catalog_registry"
import { ShowcaseEventButton } from "./ShowcaseLayout"

/**
 * Full-viewport mobile/tablet stage presenting one component at a time.
 * Mounted at z_index=45 so component overlays (Modal/Alert/ActionSheet z=50, FullscreenSheet z=60,
 * EventLogSheet z=80, ContextMenu z=100) layer naturally above it.
 */
function MobileStageSheet() {
    const is_desktop = useMediaQuery("(min-width: 1024px)")
    const mobile_stage_demo_id = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.mobile_stage_demo_id
    })

    const active_demo = find_demo_by_id(mobile_stage_demo_id)
    const is_open = active_demo !== null && !is_desktop

    const sibling_demos = active_demo ? get_tab_demos(active_demo.tab) : []
    const active_index = active_demo ? sibling_demos.findIndex((entry) => entry.id === active_demo.id) : -1
    const prev_demo = active_index > 0 ? sibling_demos[active_index - 1] : null
    const next_demo =
        active_index >= 0 && active_index < sibling_demos.length - 1 ? sibling_demos[active_index + 1] : null

    return (
        <FullscreenSheet
            open={is_open}
            on_close={() => showcase_controller.close_mobile_stage()}
            z_index={45}
            className="flex flex-col bg-background"
        >
            {active_demo && (
                <div className="flex h-full w-full flex-col">
                    {/* Top Navigation Bar */}
                    <header className="flex shrink-0 items-center justify-between gap-2 border-b border-ui-separator px-3 py-3 sm:px-5">
                        <Button
                            variant="ghost"
                            size="sm"
                            shape="pill"
                            motion="glass"
                            click_effect={button_effects.nudge(-4, 0)}
                            onClick={() => showcase_controller.close_mobile_stage()}
                            className="gap-1.5 pl-2 pr-3"
                        >
                            <ArrowLeft size={15} />
                            <span>Catalog</span>
                        </Button>

                        <div className="flex min-w-0 flex-1 flex-col items-center text-center">
                            <Text as="h2" variant="callout" weight="semibold" truncate className="max-w-full">
                                {active_demo.title}
                            </Text>
                            <Text as="span" variant="footnote" tone="tertiary" mono>
                                {active_index + 1} / {sibling_demos.length}
                            </Text>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                            <div className="inline-flex items-center gap-1">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    shape="pill"
                                    motion="rubber"
                                    click_effect={button_effects.nudge(-4, 0)}
                                    aria-label="Previous component"
                                    disabled={!prev_demo}
                                    onClick={() => {
                                        if (prev_demo) {
                                            showcase_controller.select_demo(active_demo.tab, prev_demo.id, true)
                                        }
                                    }}
                                >
                                    <ChevronLeft size={16} />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    shape="pill"
                                    motion="rubber"
                                    click_effect={button_effects.nudge(4, 0)}
                                    aria-label="Next component"
                                    disabled={!next_demo}
                                    onClick={() => {
                                        if (next_demo) {
                                            showcase_controller.select_demo(active_demo.tab, next_demo.id, true)
                                        }
                                    }}
                                >
                                    <ChevronRight size={16} />
                                </Button>
                            </div>
                            <ShowcaseEventButton compact={true} />
                        </div>
                    </header>

                    {/* Dedicated Component Stage */}
                    {active_demo.layout === "viewport" ? (
                        <div
                            key={active_demo.id}
                            className="flex min-h-0 flex-1 flex-col gap-3 px-4 pb-[calc(1rem+var(--ui-safe-bottom))] pt-4 sm:px-6"
                        >
                            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
                                <Text as="p" variant="caption" tone="secondary">
                                    {active_demo.summary}
                                </Text>
                                {active_demo.tag && (
                                    <Badge tone="subtle" shape="pill" mono>
                                        {active_demo.tag}
                                    </Badge>
                                )}
                            </div>
                            <div className="flex min-h-0 flex-1 flex-col">{active_demo.render()}</div>
                        </div>
                    ) : (
                        <div
                            key={active_demo.id}
                            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(2rem+var(--ui-safe-bottom))] pt-5 sm:px-6"
                        >
                            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <Text as="p" variant="caption" tone="secondary">
                                        {active_demo.summary}
                                    </Text>
                                    {active_demo.tag && (
                                        <Badge tone="subtle" shape="pill" mono>
                                            {active_demo.tag}
                                        </Badge>
                                    )}
                                </div>
                                {active_demo.render()}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </FullscreenSheet>
    )
}

export { MobileStageSheet }
