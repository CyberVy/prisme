import "./globals.css"
import { useState } from "react"
import { Compass, House, Layers, LayoutGrid, SlidersHorizontal } from "lucide-react"
import { ScreenSwitcher } from "@/components"
import { useController, useMediaQuery } from "@/components/hooks"
import { ROOT_SWITCHER_ID, showcase_controller } from "@/core/controllers"
import { LandingScreen } from "./landing"
import { LaunchAnimation } from "./LaunchAnimation"
import { CatalogWorkspace, EventLogSheet, MobileStageSheet, OverviewShowcase } from "./showcase"

import type { ScreenSwitcherItem } from "@/components"
import type { ShowcaseTabId } from "@/core/controllers"

const APP_SCREENS: ScreenSwitcherItem<ShowcaseTabId>[] = [
    {
        id: "home",
        label: "Home",
        icon: <House />,
        native_icon: "house",
        content: <LandingScreen />
    },
    {
        id: "overview",
        label: "Overview",
        icon: <Compass />,
        native_icon: "safari",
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

export function App() {
    const is_desktop = useMediaQuery("(min-width: 1024px)")
    const active_tab = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.active_tab
    })
    const toolbar_layout = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.toolbar_layout
    })
    const mobile_stage_demo_id = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.mobile_stage_demo_id
    })
    const launch_replay_token = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.launch_replay_token
    })

    const [dismissed_launch_token, set_dismissed_launch_token] = useState(-1)
    const show_launch_animation = dismissed_launch_token !== launch_replay_token
    const is_mobile_stage_open = mobile_stage_demo_id !== null && !is_desktop

    return (
        <>
            <div
                className="min-h-screen bg-background text-foreground selection:bg-foreground selection:text-background"
                {...(show_launch_animation ? { inert: true } : {})}
            >
                <ScreenSwitcher
                    id={ROOT_SWITCHER_ID}
                    screens={APP_SCREENS}
                    active_screen_id={active_tab}
                    keep_alive_default={true}
                    remember_scroll={true}
                    toolbar_layout={toolbar_layout}
                    toolbar_hidden={show_launch_animation || is_mobile_stage_open}
                    on_screen_change={(screen_id) => showcase_controller.set_active_tab(screen_id)}
                />
                <MobileStageSheet />
                <EventLogSheet />
            </div>

            {show_launch_animation && (
                <LaunchAnimation
                    key={launch_replay_token}
                    on_finish={() => set_dismissed_launch_token(launch_replay_token)}
                />
            )}
        </>
    )
}
