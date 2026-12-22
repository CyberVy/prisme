import "./globals.css"
import { lazy, Suspense, useState } from "react"
import { useController } from "@/components/hooks"
import { INITIAL_SHOWCASE_STATE, showcase_controller } from "@/core/controllers"
import { LandingPage } from "./LandingPage"
import { LaunchAnimation } from "./LaunchAnimation"

const ShowcaseWorkbench = lazy(() => import("./showcase/ShowcaseWorkbench"))

export function App() {
    const is_showcase_open = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.is_open,
        server_snapshot: INITIAL_SHOWCASE_STATE.is_open
    })
    const launch_replay_token = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.launch_replay_token,
        server_snapshot: INITIAL_SHOWCASE_STATE.launch_replay_token
    })

    const [dismissed_launch_token, set_dismissed_launch_token] = useState(() => {
        const initial_state = showcase_controller.state
        return initial_state.is_open ? initial_state.launch_replay_token : -1
    })
    const show_launch_animation = dismissed_launch_token !== launch_replay_token

    return (
        <>
            <div
                className="min-h-screen bg-background text-foreground selection:bg-foreground selection:text-background"
                {...(show_launch_animation ? { inert: true } : {})}
            >
                {is_showcase_open ? (
                    <Suspense fallback={<div className="min-h-screen bg-background" />}>
                        <ShowcaseWorkbench is_launch_animation_active={show_launch_animation} />
                    </Suspense>
                ) : (
                    <LandingPage />
                )}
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
