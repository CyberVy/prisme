"use client"

import { House, Layers, LayoutGrid, SlidersHorizontal } from "lucide-react"
import { ViewSwitcher } from "@/components"
import { useController, useMediaQuery } from "@/components/hooks"
import { INITIAL_SHOWCASE_STATE, showcase_controller } from "@/core/controllers"
import { CatalogWorkspace } from "./CatalogWorkspace"
import { EventLogSheet } from "./EventLogSheet"
import { MobileStageSheet } from "./MobileStageSheet"
import { OverviewShowcase } from "./OverviewShowcase"

import type { View } from "@/components"
import type { ShowcaseTabId } from "@/core/controllers"

const SHOWCASE_VIEWS: View<ShowcaseTabId>[] = [
    {
        id: "overview",
        label: "Overview",
        icon: <House />,
        native_icon: "house",
        content: <OverviewShowcase />
    },
    {
        id: "overlays",
        label: "Overlays",
        icon: <Layers />,
        native_icon: "square.stack.3d.up",
        content: <CatalogWorkspace tab="overlays" />
    },
    {
        id: "controls",
        label: "Controls",
        icon: <SlidersHorizontal />,
        native_icon: "slider.horizontal.3",
        content: <CatalogWorkspace tab="controls" />
    },
    {
        id: "views",
        label: "Views",
        icon: <LayoutGrid />,
        native_icon: "square.grid.2x2",
        content: <CatalogWorkspace tab="views" />
    }
]

export type ShowcaseWorkbenchProps = {
    is_launch_animation_active?: boolean
}

function ShowcaseWorkbench({ is_launch_animation_active = false }: ShowcaseWorkbenchProps) {
    const is_desktop = useMediaQuery("(min-width: 1024px)", false)
    const active_tab = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.active_tab,
        server_snapshot: INITIAL_SHOWCASE_STATE.active_tab
    })
    const toolbar_layout = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.toolbar_layout,
        server_snapshot: INITIAL_SHOWCASE_STATE.toolbar_layout
    })
    const mobile_stage_demo_id = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.mobile_stage_demo_id,
        server_snapshot: INITIAL_SHOWCASE_STATE.mobile_stage_demo_id
    })

    const is_mobile_stage_open = mobile_stage_demo_id !== null && !is_desktop

    return (
        <>
            <ViewSwitcher
                id="root-showcase"
                views={SHOWCASE_VIEWS}
                active_view_id={active_tab}
                keep_alive_default={true}
                remember_scroll={true}
                toolbar_layout={toolbar_layout}
                toolbar_hidden={is_launch_animation_active || is_mobile_stage_open}
                on_view_change={(view_id) => showcase_controller.set_active_tab(view_id)}
            />
            <MobileStageSheet />
            <EventLogSheet />
        </>
    )
}

export { ShowcaseWorkbench }
export default ShowcaseWorkbench
