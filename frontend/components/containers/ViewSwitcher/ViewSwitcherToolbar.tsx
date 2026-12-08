"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { ios_uikit } from "@/infra"
import { useController, useNativeSurface } from "../../hooks"
import { HapticContainer, trigger_non_ios_haptic } from "../../feedback/HapticContainer"
import { join_classes } from "../../utils"
import {
    INITIAL_VIEW_SWITCHER_STATE,
    resolve_host_status,
    resolve_toolbar_active_color,
    view_switcher_controller
} from "./ViewSwitcherController"
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react"
import type { UIKitEasing, UIKitNodeStyle, UIKitTransition, UIKitViewportPlacement } from "@/infra"
import type { ToolbarColor, ToolbarLayout, View, ViewSwitcherToolbarProps } from "./types"
import styles from "./ViewSwitcher.module.css"

const TOOLBAR_TRANSITION_EASING: UIKitEasing = [0.4, 0, 0.2, 1]
const TOOLBAR_TRANSITION_DURATION = 0.3
const TOOLBAR_TRANSITION: UIKitTransition = {
    duration: TOOLBAR_TRANSITION_DURATION,
    easing: TOOLBAR_TRANSITION_EASING
}
const BOTTOM_ITEM_WIDTH = 64
const BOTTOM_CHROME_WIDTH = 28
const BOTTOM_PILL_HEIGHT = 61
const BOTTOM_INSET = 22.5
const TOP_PILL_HEIGHT = 38
const TOP_BASE_INSET = 12
const TOP_SAFE_AREA_EXTRA_INSET = 12
const SCRUB_DRAG_THRESHOLD_PX = 6
const SCRUB_MAX_EDGE_OVERSHOOT_PX = 6
const SCRUB_EDGE_RESISTANCE = 0.22
const MIN_LIFT_DWELL_MS = 190
const POINTER_CLICK_SUPPRESS_WINDOW_MS = 500

const SNAP_SPRING_STIFFNESS = 380
const SNAP_SPRING_DAMPING = 28
const DRAG_SPRING_STIFFNESS = 1400
const DRAG_SPRING_DAMPING = 74
const LIFT_UP_STIFFNESS = 280
const LIFT_UP_DAMPING = 24
const LIFT_DOWN_STIFFNESS = 220
const LIFT_DOWN_DAMPING = 26
const LIFT_RETAP_IMPULSE = -20
const LIFT_RETAP_THRESHOLD = 0.25
const SHELL_LIFT_SCALE_X = 0.028
const SHELL_LIFT_SCALE_Y = 0.04
const PILL_LIFT_SCALE_X = 0.05
const PILL_LIFT_SCALE_Y = 0.06
const SPRING_MAX_SUBSTEP_S = 1 / 120
const SPRING_MAX_FRAME_DT_S = 0.032
const SPRING_MAX_VELOCITY_PX_S = 1800
const SPRING_SETTLE_POS_EPSILON = 0.2
const SPRING_SETTLE_VEL_EPSILON = 2
const LIFT_SETTLE_EPSILON = 0.002
const LIFT_SETTLE_VEL_EPSILON = 0.02
const SPRING_MAX_VELOCITY_STRETCH = 0.065
const ITEM_LENS_MAX_MAGNIFY = 0.075
const ITEM_LENS_RADIUS_RATIO = 0.92

type SpringMode = "snap" | "drag"

interface IndicatorSpringState {
    active: boolean
    x: number
    vx: number
    target_x: number
    cell_width: number
    mode: SpringMode
    lift: number
    lift_v: number
    lift_target: number
    last_time: number | null
    raf_id: number | null
}

interface ScrubGestureSession {
    pointer_id: number
    start_x: number
    track_center_x: number
    track_width: number
    track_top: number
    track_bottom: number
    cell_width: number
    max_x: number
    grab_offset_x: number
    is_dragging: boolean
    current_target_index: number
}

function prefers_reduced_motion(): boolean {
    return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function clamp_index(index: number, count: number): number {
    if (count <= 0) return -1
    return Math.max(0, Math.min(count - 1, index))
}

function apply_edge_resistance(value: number, min: number, max: number): number {
    if (value < min) {
        return min - Math.min(SCRUB_MAX_EDGE_OVERSHOOT_PX, (min - value) * SCRUB_EDGE_RESISTANCE)
    }
    if (value > max) {
        return max + Math.min(SCRUB_MAX_EDGE_OVERSHOOT_PX, (value - max) * SCRUB_EDGE_RESISTANCE)
    }
    return value
}

function trigger_selection_haptic(): void {
    if (!ios_uikit.haptic("selection")) {
        trigger_non_ios_haptic()
    }
}

function stop_touch_propagation(event: TouchEvent): void {
    event.stopPropagation()
}

function attach_touch_bubble_guard(node: HTMLDivElement | null): (() => void) | undefined {
    if (!node) return
    node.addEventListener("touchstart", stop_touch_propagation, { passive: true })
    node.addEventListener("touchmove", stop_touch_propagation, { passive: true })
    node.addEventListener("touchend", stop_touch_propagation, { passive: true })
    node.addEventListener("touchcancel", stop_touch_propagation, { passive: true })
    return () => {
        node.removeEventListener("touchstart", stop_touch_propagation)
        node.removeEventListener("touchmove", stop_touch_propagation)
        node.removeEventListener("touchend", stop_touch_propagation)
        node.removeEventListener("touchcancel", stop_touch_propagation)
    }
}

function is_native_toolbar_available(layout: ToolbarLayout): boolean {
    if (layout === "top-floating") {
        return ios_uikit.has_liquid_glass() && ios_uikit.views.supports("segmented_control")
    }
    return ios_uikit.views.supports("tab_bar")
}

/**
 * Isolated controller subscriber for web and iOS native toolbars.
 * Keeping this subscription out of ViewSwitcher ensures toolbar preview/visibility
 * changes during Step 3-5 never trigger panel tree re-renders.
 */
export function ViewSwitcherToolbarHost<T extends string>({
    switcher_id,
    host_switcher_id,
    host_view_id,
    views,
    active_view_id,
    toolbar_layout,
    toolbar_suppressed,
    active_color,
    on_view_select
}: {
    switcher_id: string
    host_switcher_id: string | null
    host_view_id: string | null
    views: View<T>[]
    active_view_id: T
    toolbar_layout: ToolbarLayout
    toolbar_suppressed: boolean
    active_color?: ToolbarColor
    on_view_select: (view_id: T) => boolean
}) {
    const controller_state = useController(view_switcher_controller, {
        events: "change",
        server_snapshot: INITIAL_VIEW_SWITCHER_STATE
    })

    const { is_host_visible, is_host_transitioning, is_host_animated } = resolve_host_status(
        controller_state,
        host_switcher_id,
        host_view_id
    )
    const instance = controller_state.instances[switcher_id]
    const visual_active_view_id = (instance?.preview_view_id as T | null) ?? active_view_id
    const visual_active_view = views.find((view) => view.id === visual_active_view_id)

    const is_interactive = controller_state.active_transition_switcher_id === null
    const is_visible = !visual_active_view?.hide_toolbar && !controller_state.is_toolbar_hidden
    const resolved_active_color = resolve_toolbar_active_color(
        controller_state,
        switcher_id,
        visual_active_view_id,
        visual_active_view?.active_color,
        active_color
    )

    const native_toolbar_active = is_native_toolbar_available(toolbar_layout)
    const native_enabled = native_toolbar_active && !toolbar_suppressed
    const is_top = toolbar_layout === "top-floating"
    const should_show = is_host_visible && is_visible && views.length > 0

    // Animate visibility changes triggered by hide/show or host swipes;
    // keep initial mounts and instant host tab taps non-animated.
    const [transition_state, set_transition_state] = useState({
        is_host_visible,
        is_visible,
        animate: false
    })
    if (transition_state.is_host_visible !== is_host_visible || transition_state.is_visible !== is_visible) {
        const is_visible_changed = transition_state.is_visible !== is_visible
        set_transition_state({
            is_host_visible,
            is_visible,
            animate: is_visible_changed || is_host_transitioning || is_host_animated
        })
    }

    const hidden_transform = { x: 0, y: is_top ? -80 : 80, scale: 0.9 }
    const native_style: UIKitNodeStyle = {
        opacity: should_show ? 1 : 0,
        interactive: should_show && is_interactive,
        z_index: 50,
        transform: should_show ? { x: 0, y: 0, scale: 1 } : hidden_transform
    }

    const native_placement: UIKitViewportPlacement = is_top
        ? {
              anchor: "top-center",
              insets: { top: TOP_BASE_INSET },
              safe_area: { top: TOP_SAFE_AREA_EXTRA_INSET },
              size: { height: TOP_PILL_HEIGHT }
          }
        : {
              anchor: "bottom-center",
              insets: { bottom: BOTTOM_INSET },
              size: {
                  width: Math.max(views.length, 1) * BOTTOM_ITEM_WIDTH + BOTTOM_CHROME_WIDTH,
                  height: BOTTOM_PILL_HEIGHT
              }
          }

    const native_items = views.map((view) => ({
        id: view.id,
        label: view.label ?? "",
        icon: view.native_icon ?? ""
    }))

    const native_props = is_top
        ? {
              items: native_items,
              active_id: visual_active_view_id,
              active_color: resolved_active_color
          }
        : {
              items: native_items,
              active_id: visual_active_view_id,
              tint_color: resolved_active_color
          }

    useNativeSurface({
        id: `view_switcher_toolbar:${toolbar_layout}:${switcher_id}`,
        kind: is_top ? "segmented_control" : "tab_bar",
        enabled: native_enabled,
        space: "viewport",
        placement: native_placement,
        size_mode: is_top ? "intrinsic-width" : "exact",
        style: native_style,
        transition: transition_state.animate ? TOOLBAR_TRANSITION : undefined,
        enter_transition: null,
        props: native_props,
        on_event: (event) => {
            if (event.type !== "select" || !event.payload.id) return
            return on_view_select(event.payload.id as T)
        }
    })

    if (native_toolbar_active || toolbar_suppressed) return null

    return (
        <ViewSwitcherToolbar
            views={views}
            active_view_id={visual_active_view_id}
            toolbar_layout={toolbar_layout}
            visible={is_visible}
            interactive={is_interactive}
            active_color={resolved_active_color}
            on_view_select={on_view_select}
        />
    )
}

/** Presentation only; ViewSwitcherToolbarHost owns reactive controller state. */
export function ViewSwitcherToolbar<T extends string>(props: ViewSwitcherToolbarProps<T>) {
    if (props.toolbar_layout === "bottom-floating") {
        return <BottomFloatingToolbar {...props} />
    }

    return <TopFloatingToolbar {...props} />
}

function BottomFloatingToolbar<T extends string>({
    views,
    active_view_id,
    visible,
    interactive,
    active_color,
    on_view_select
}: ViewSwitcherToolbarProps<T>) {
    const shell_ref = useRef<HTMLDivElement | null>(null)
    const track_ref = useRef<HTMLDivElement | null>(null)
    const indicator_ref = useRef<HTMLDivElement | null>(null)
    const indicator_pill_ref = useRef<HTMLDivElement | null>(null)
    const indicator_glow_ref = useRef<HTMLDivElement | null>(null)
    const item_content_refs = useRef<Array<HTMLSpanElement | null>>([])
    const gesture_ref = useRef<ScrubGestureSession | null>(null)
    const cleanup_window_listeners_ref = useRef<(() => void) | null>(null)
    const suppress_next_click_ref = useRef(false)
    const last_pointer_end_time_ref = useRef(-Infinity)
    const pending_tap_view_id_ref = useRef<T | null>(null)
    const lift_started_at_ref = useRef(0)
    const lift_release_timer_ref = useRef<number | null>(null)
    const spring_ref = useRef<IndicatorSpringState>({
        active: false,
        x: 0,
        vx: 0,
        target_x: 0,
        cell_width: 0,
        mode: "snap",
        lift: 0,
        lift_v: 0,
        lift_target: 0,
        last_time: null,
        raf_id: null
    })

    const [preview_index, set_preview_index] = useState<number | null>(null)
    const [is_dragging, set_is_dragging] = useState(false)

    const active_index = views.findIndex((view) => view.id === active_view_id)
    const visual_index = preview_index ?? active_index
    const tab_count = views.length
    const last_visual_index_ref = useRef(visual_index)

    const clear_lift_release_timer = () => {
        if (lift_release_timer_ref.current !== null) {
            window.clearTimeout(lift_release_timer_ref.current)
            lift_release_timer_ref.current = null
        }
    }

    const detach_window_listeners = () => {
        cleanup_window_listeners_ref.current?.()
        cleanup_window_listeners_ref.current = null
    }

    const clear_item_lens_scales = () => {
        for (const el of item_content_refs.current) {
            if (el && el.style.transform !== "") {
                el.style.transform = ""
            }
        }
    }

    const write_item_lens_scales = (pill_x: number, cell_width: number, lift: number) => {
        if (prefers_reduced_motion() || cell_width <= 0 || lift <= 0.001) {
            clear_item_lens_scales()
            return
        }

        const pill_center = pill_x + cell_width / 2
        const radius = cell_width * ITEM_LENS_RADIUS_RATIO

        for (let index = 0; index < item_content_refs.current.length; index += 1) {
            const el = item_content_refs.current[index]
            if (!el) continue

            const dist = Math.abs(pill_center - (index + 0.5) * cell_width)
            if (dist >= radius) {
                if (el.style.transform !== "") {
                    el.style.transform = ""
                }
                continue
            }

            const proximity = 0.5 * (1 + Math.cos((Math.PI * dist) / radius))
            const scale = 1 + proximity * lift * ITEM_LENS_MAX_MAGNIFY
            el.style.transform = scale > 1.0005 ? `scale(${scale.toFixed(4)})` : ""
        }
    }

    const write_pill_lift_visuals = (lift: number) => {
        const shell_el = shell_ref.current
        const pill_el = indicator_pill_ref.current
        const glow_el = indicator_glow_ref.current
        const reduced = prefers_reduced_motion()

        if (shell_el) {
            if (!reduced && lift > 0.001) {
                const scale_x = (1 + lift * SHELL_LIFT_SCALE_X).toFixed(4)
                const scale_y = (1 + lift * SHELL_LIFT_SCALE_Y).toFixed(4)
                shell_el.style.transform = `scale(${scale_x}, ${scale_y})`
            } else if (shell_el.style.transform !== "") {
                shell_el.style.transform = ""
            }
        }

        if (pill_el) {
            if (!reduced && lift > 0.001) {
                const scale_x = (1 + lift * PILL_LIFT_SCALE_X).toFixed(4)
                const scale_y = (1 + lift * PILL_LIFT_SCALE_Y).toFixed(4)
                pill_el.style.transform = `scale(${scale_x}, ${scale_y})`
            } else if (pill_el.style.transform !== "") {
                pill_el.style.transform = ""
            }
        }

        if (glow_el) {
            if (lift > 0.001) {
                glow_el.style.opacity = Math.min(1, lift).toFixed(4)
            } else if (glow_el.style.opacity !== "") {
                glow_el.style.opacity = ""
            }
        }
    }

    const write_indicator_transform = (x: number, vx: number) => {
        const indicator_el = indicator_ref.current
        if (!indicator_el) return
        const stretch = prefers_reduced_motion() ? 0 : Math.min(Math.abs(vx) * 0.00008, SPRING_MAX_VELOCITY_STRETCH)
        if (stretch > 0.001) {
            const scale_x = (1 + stretch).toFixed(4)
            const scale_y = (1 - stretch * 0.45).toFixed(4)
            indicator_el.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) scale(${scale_x}, ${scale_y})`
        } else {
            indicator_el.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`
        }
    }

    const stop_spring = (clear_inline_transform: boolean, reset_lift = false) => {
        const spring = spring_ref.current
        if (spring.raf_id !== null) {
            cancelAnimationFrame(spring.raf_id)
            spring.raf_id = null
        }
        spring.active = false
        spring.vx = 0
        spring.last_time = null
        if (reset_lift) {
            spring.lift = 0
            spring.lift_v = 0
            spring.lift_target = 0
            write_pill_lift_visuals(0)
            clear_item_lens_scales()
        }
        if (clear_inline_transform && indicator_ref.current) {
            indicator_ref.current.style.transform = ""
        }
    }

    const tick_spring = (timestamp: number) => {
        const spring = spring_ref.current
        spring.raf_id = null
        if (!spring.active) return

        const raw_dt_s = spring.last_time === null ? 1 / 60 : (timestamp - spring.last_time) / 1000
        spring.last_time = timestamp
        const clamped_dt_s = Math.min(Math.max(raw_dt_s, 0.001), SPRING_MAX_FRAME_DT_S)

        const x_stiffness = spring.mode === "drag" ? DRAG_SPRING_STIFFNESS : SNAP_SPRING_STIFFNESS
        const x_damping = spring.mode === "drag" ? DRAG_SPRING_DAMPING : SNAP_SPRING_DAMPING
        const lift_stiffness = spring.lift_target > 0.5 ? LIFT_UP_STIFFNESS : LIFT_DOWN_STIFFNESS
        const lift_damping = spring.lift_target > 0.5 ? LIFT_UP_DAMPING : LIFT_DOWN_DAMPING

        let remaining = clamped_dt_s
        while (remaining > 0) {
            const step = Math.min(remaining, SPRING_MAX_SUBSTEP_S)
            const x_accel = x_stiffness * (spring.target_x - spring.x) - x_damping * spring.vx
            spring.vx += x_accel * step
            spring.x += spring.vx * step

            const lift_accel = lift_stiffness * (spring.lift_target - spring.lift) - lift_damping * spring.lift_v
            spring.lift_v += lift_accel * step
            spring.lift = Math.max(0, spring.lift + spring.lift_v * step)

            remaining -= step
        }

        const is_holding_drag = spring.mode === "drag" && gesture_ref.current?.is_dragging === true
        const x_settled =
            !is_holding_drag &&
            Math.abs(spring.target_x - spring.x) < SPRING_SETTLE_POS_EPSILON &&
            Math.abs(spring.vx) < SPRING_SETTLE_VEL_EPSILON
        const lift_settled =
            Math.abs(spring.lift_target - spring.lift) < LIFT_SETTLE_EPSILON &&
            Math.abs(spring.lift_v) < LIFT_SETTLE_VEL_EPSILON

        if (x_settled && lift_settled) {
            spring.x = spring.target_x
            spring.lift = spring.lift_target
            spring.lift_v = 0
            stop_spring(true)
            write_pill_lift_visuals(spring.lift)
            write_item_lens_scales(spring.x, spring.cell_width, spring.lift)
            return
        }

        if (x_settled) {
            spring.x = spring.target_x
            spring.vx = 0
            if (indicator_ref.current && indicator_ref.current.style.transform !== "") {
                write_indicator_transform(spring.x, 0)
            }
        } else {
            write_indicator_transform(spring.x, spring.vx)
        }

        write_pill_lift_visuals(spring.lift)
        write_item_lens_scales(spring.x, spring.cell_width, spring.lift)
        spring.raf_id = requestAnimationFrame(tick_spring)
    }

    const ensure_spring_running = () => {
        const spring = spring_ref.current
        spring.active = true
        if (spring.raf_id === null) {
            spring.last_time = null
            spring.raf_id = requestAnimationFrame(tick_spring)
        }
    }

    const measure_cell_width = (): number => {
        const track_el = track_ref.current
        if (!track_el || tab_count <= 0) return 0
        const width = track_el.offsetWidth || track_el.getBoundingClientRect().width
        return width > 0 ? width / tab_count : 0
    }

    const spring_to = (target_x: number, mode: SpringMode, fallback_from_x?: number, cell_width?: number) => {
        const spring = spring_ref.current
        if (cell_width !== undefined && cell_width > 0) {
            spring.cell_width = cell_width
        } else if (spring.cell_width <= 0) {
            spring.cell_width = measure_cell_width()
        }

        if (prefers_reduced_motion()) {
            spring.x = target_x
            spring.target_x = target_x
            clear_item_lens_scales()
            if (mode === "drag") {
                stop_spring(false)
                write_indicator_transform(target_x, 0)
            } else {
                stop_spring(true)
            }
            return
        }

        if (!spring.active && fallback_from_x !== undefined) {
            spring.x = fallback_from_x
            spring.vx = 0
        }
        spring.target_x = target_x
        spring.mode = mode
        spring.vx = Math.max(-SPRING_MAX_VELOCITY_PX_S, Math.min(SPRING_MAX_VELOCITY_PX_S, spring.vx))

        const is_holding_drag = mode === "drag" && gesture_ref.current?.is_dragging === true
        if (!is_holding_drag && !spring.active && Math.abs(spring.target_x - spring.x) < SPRING_SETTLE_POS_EPSILON) {
            spring.x = target_x
            return
        }

        // Synchronously anchor inline transform so React updating --active-index in the same commit never jumps.
        write_indicator_transform(spring.x, spring.vx)
        ensure_spring_running()
    }

    const set_lift_target = (
        next_target: 0 | 1,
        cell_width?: number,
        fallback_x?: number,
        allow_retap_impulse = false
    ) => {
        const spring = spring_ref.current
        spring.lift_target = next_target

        if (prefers_reduced_motion()) {
            spring.lift = next_target
            spring.lift_v = 0
            write_pill_lift_visuals(next_target)
            clear_item_lens_scales()
            return
        }

        if (cell_width !== undefined && cell_width > 0) {
            spring.cell_width = cell_width
        } else if (spring.cell_width <= 0) {
            spring.cell_width = measure_cell_width()
        }

        if (!spring.active && fallback_x !== undefined) {
            spring.x = fallback_x
            spring.target_x = fallback_x
            spring.vx = 0
        }

        // Inject an elastic recoil impulse when tapping an already-lifted pill
        // so rapid repeated taps produce a distinct dip-and-rebound pulse on every tap.
        if (allow_retap_impulse && next_target === 1 && spring.lift > LIFT_RETAP_THRESHOLD) {
            spring.lift_v = Math.min(spring.lift_v, LIFT_RETAP_IMPULSE * Math.min(spring.lift, 1))
        }

        if (
            Math.abs(spring.lift_target - spring.lift) >= LIFT_SETTLE_EPSILON ||
            Math.abs(spring.lift_v) >= LIFT_SETTLE_VEL_EPSILON
        ) {
            ensure_spring_running()
        }
    }

    const begin_lift = (timestamp: number, cell_width?: number, fallback_x?: number) => {
        clear_lift_release_timer()
        lift_started_at_ref.current = timestamp
        set_lift_target(1, cell_width, fallback_x, true)
    }

    const release_lift = (timestamp?: number) => {
        clear_lift_release_timer()
        if (timestamp === undefined || prefers_reduced_motion()) {
            set_lift_target(0)
            return
        }

        const elapsed = Math.max(0, timestamp - lift_started_at_ref.current)
        const remaining = MIN_LIFT_DWELL_MS - elapsed
        if (remaining <= 0) {
            set_lift_target(0)
            return
        }

        lift_release_timer_ref.current = window.setTimeout(() => {
            lift_release_timer_ref.current = null
            if (gesture_ref.current === null) {
                set_lift_target(0)
            }
        }, remaining)
    }

    const cancel_gesture = () => {
        const had_pending_tap = pending_tap_view_id_ref.current !== null
        pending_tap_view_id_ref.current = null

        const gesture = gesture_ref.current
        if (!gesture) {
            if (had_pending_tap) {
                set_preview_index(null)
            }
            return
        }
        gesture_ref.current = null
        detach_window_listeners()

        const track_el = track_ref.current
        if (track_el?.hasPointerCapture(gesture.pointer_id)) {
            track_el.releasePointerCapture(gesture.pointer_id)
        }

        set_is_dragging(false)
        set_preview_index(null)
        release_lift()

        const cell_width = measure_cell_width()
        if (cell_width > 0 && active_index >= 0) {
            spring_to(active_index * cell_width, "snap", undefined, cell_width)
        } else {
            stop_spring(true, true)
        }
    }

    // Single owner for discrete slot transitions (press-down glide, external view switches,
    // cancelled/blocked press bounce-back). Tracks visual_index so committing a previewed tab
    // on long-press release (visual_index unchanged) never replays the slide animation.
    useLayoutEffect(() => {
        const prev_index = last_visual_index_ref.current
        last_visual_index_ref.current = visual_index

        if (prev_index === visual_index || prev_index < 0 || visual_index < 0) return
        if (gesture_ref.current?.is_dragging) return

        const cell_width = measure_cell_width()
        if (cell_width <= 0) return

        spring_to(visual_index * cell_width, "snap", prev_index * cell_width, cell_width)
    }, [visual_index, tab_count])

    useEffect(() => {
        if (!interactive || !visible) {
            cancel_gesture()
        }
    }, [interactive, visible])

    useEffect(() => {
        cancel_gesture()
        stop_spring(true, true)
        item_content_refs.current.length = tab_count
    }, [tab_count])

    useEffect(() => {
        return () => {
            detach_window_listeners()
            clear_lift_release_timer()
            pending_tap_view_id_ref.current = null
            stop_spring(false, true)
            gesture_ref.current = null
        }
    }, [])

    const finish_gesture = (
        pointer_id: number,
        should_commit: boolean,
        timestamp?: number,
        release_client_y?: number
    ) => {
        const gesture = gesture_ref.current
        if (!gesture || gesture.pointer_id !== pointer_id) return
        gesture_ref.current = null
        detach_window_listeners()

        const track_el = track_ref.current
        if (track_el?.hasPointerCapture(pointer_id)) {
            track_el.releasePointerCapture(pointer_id)
        }

        const within_tap_release_zone =
            gesture.is_dragging ||
            release_client_y === undefined ||
            (release_client_y >= gesture.track_top && release_client_y <= gesture.track_bottom)

        const commit_intent = should_commit && within_tap_release_zone
        const target_index = commit_intent ? gesture.current_target_index : active_index
        const target_view = target_index >= 0 ? views[target_index] : undefined
        const will_switch = commit_intent && Boolean(target_view && target_view.id !== active_view_id)

        suppress_next_click_ref.current = true
        if (timestamp !== undefined) {
            last_pointer_end_time_ref.current = timestamp
        }

        set_is_dragging(false)
        release_lift(should_commit ? timestamp : undefined)

        if (gesture.is_dragging) {
            pending_tap_view_id_ref.current = null
            set_preview_index(null)
            if (target_index >= 0) {
                spring_to(target_index * gesture.cell_width, "snap", undefined, gesture.cell_width)
            } else {
                stop_spring(true, true)
            }
            if (will_switch && target_view) {
                on_view_select(target_view.id)
            }
            return
        }

        if (will_switch && target_view) {
            // Defer non-drag view switches to the native click so iOS Safari does not
            // cancel HapticContainer's <label><input switch> activation on window.scrollTo.
            pending_tap_view_id_ref.current = target_view.id
            return
        }

        pending_tap_view_id_ref.current = null
        set_preview_index(null)
    }

    const handle_pointer_down = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (!interactive || !visible || tab_count === 0) return
        if (event.pointerType === "mouse" && event.button !== 0) return
        if (gesture_ref.current !== null) return

        pending_tap_view_id_ref.current = null

        const track_el = track_ref.current
        if (!track_el) return

        const rect = track_el.getBoundingClientRect()
        const track_width = track_el.offsetWidth || rect.width
        if (track_width <= 0 || rect.width <= 0) return

        const track_center_x = rect.left + rect.width / 2
        const current_scale_x = rect.width / track_width
        const cell_width = track_width / tab_count
        const local_x = (event.clientX - track_center_x) / current_scale_x + track_width / 2
        const hit_index = clamp_index(Math.floor(local_x / cell_width), tab_count)
        if (hit_index < 0) return

        const started_on_active = hit_index === active_index && active_index >= 0
        const current_slot_x = Math.max(0, active_index) * cell_width

        gesture_ref.current = {
            pointer_id: event.pointerId,
            start_x: event.clientX,
            track_center_x,
            track_width,
            track_top: rect.top,
            track_bottom: rect.bottom,
            cell_width,
            max_x: Math.max(0, (tab_count - 1) * cell_width),
            grab_offset_x: started_on_active ? local_x - current_slot_x : cell_width / 2,
            is_dragging: false,
            current_target_index: hit_index
        }

        // Immediately lift and preview the pressed tab on touch/pointer down;
        // useLayoutEffect glides the indicator smoothly via the 1D spring before paint.
        begin_lift(event.timeStamp, cell_width, current_slot_x)
        set_preview_index(hit_index)

        const on_window_pointer_up = (window_event: PointerEvent) => {
            finish_gesture(window_event.pointerId, true, window_event.timeStamp, window_event.clientY)
        }
        const on_window_pointer_cancel = (window_event: PointerEvent) => {
            finish_gesture(window_event.pointerId, false, window_event.timeStamp)
        }
        window.addEventListener("pointerup", on_window_pointer_up)
        window.addEventListener("pointercancel", on_window_pointer_cancel)
        cleanup_window_listeners_ref.current = () => {
            window.removeEventListener("pointerup", on_window_pointer_up)
            window.removeEventListener("pointercancel", on_window_pointer_cancel)
        }
    }

    const handle_pointer_move = (event: ReactPointerEvent<HTMLDivElement>) => {
        const gesture = gesture_ref.current
        if (!gesture || gesture.pointer_id !== event.pointerId) return

        if (!gesture.is_dragging) {
            if (Math.abs(event.clientX - gesture.start_x) < SCRUB_DRAG_THRESHOLD_PX) return

            gesture.is_dragging = true
            const track_el = track_ref.current
            if (track_el && !track_el.hasPointerCapture(event.pointerId)) {
                try {
                    track_el.setPointerCapture(event.pointerId)
                } catch {
                    // Pointer capture may fail if pointer already lifted; window listeners remain active.
                }
            }
            set_is_dragging(true)
        }

        const current_scale_x = prefers_reduced_motion() ? 1 : 1 + spring_ref.current.lift * SHELL_LIFT_SCALE_X
        const local_x = (event.clientX - gesture.track_center_x) / current_scale_x + gesture.track_width / 2
        const raw_x = local_x - gesture.grab_offset_x
        const resisted_x = apply_edge_resistance(raw_x, 0, gesture.max_x)
        spring_to(resisted_x, "drag", gesture.current_target_index * gesture.cell_width, gesture.cell_width)

        const pill_center_x = raw_x + gesture.cell_width / 2
        const next_index = clamp_index(Math.floor(pill_center_x / gesture.cell_width), tab_count)
        if (next_index >= 0 && next_index !== gesture.current_target_index) {
            gesture.current_target_index = next_index
            set_preview_index(next_index)
            trigger_selection_haptic()
        }
    }

    const handle_pointer_up = (event: ReactPointerEvent<HTMLDivElement>) => {
        finish_gesture(event.pointerId, true, event.timeStamp, event.clientY)
    }

    const handle_pointer_cancel = (event: ReactPointerEvent<HTMLDivElement>) => {
        finish_gesture(event.pointerId, false, event.timeStamp)
    }

    const track_style = {
        "--tab-count": Math.max(tab_count, 1),
        "--active-index": Math.max(visual_index, 0)
    } as CSSProperties

    return (
        <div
            ref={attach_touch_bubble_guard}
            className={join_classes(
                styles["viewswitcher-toolbar-bottom"],
                "fixed left-1/2 -translate-x-1/2 z-50",
                styles["viewswitcher-toolbar"],
                !visible && styles["toolbar-hidden"]
            )}
        >
            <div ref={shell_ref} className={join_classes("flex items-center", styles["bottom-toolbar-shell"])}>
                <div
                    ref={track_ref}
                    role="tablist"
                    aria-orientation="horizontal"
                    style={track_style}
                    className={styles["bottom-toolbar-track"]}
                    onPointerDown={handle_pointer_down}
                    onPointerMove={handle_pointer_move}
                    onPointerUp={handle_pointer_up}
                    onPointerCancel={handle_pointer_cancel}
                    onContextMenu={(event) => event.preventDefault()}
                >
                    <div
                        ref={indicator_ref}
                        aria-hidden="true"
                        data-hidden={visual_index < 0 ? "true" : undefined}
                        className={styles["bottom-toolbar-indicator"]}
                    >
                        <div ref={indicator_pill_ref} className={styles["bottom-toolbar-indicator-pill"]}>
                            <div ref={indicator_glow_ref} className={styles["bottom-toolbar-indicator-glow"]} />
                        </div>
                    </div>

                    {views.map((view, index) => {
                        const is_committed_active = view.id === active_view_id
                        const is_visual_active = index === visual_index

                        const custom_active_style =
                            is_visual_active && active_color
                                ? ({
                                      "--viewswitcher-active-light": active_color.light,
                                      "--viewswitcher-active-dark": active_color.dark
                                  } as CSSProperties)
                                : undefined

                        const text_class = is_visual_active
                            ? active_color
                                ? styles["toolbar-item-active-custom"]
                                : "text-ui-label-strong"
                            : "text-ui-label-secondary"

                        return (
                            <button
                                key={view.id}
                                type="button"
                                role="tab"
                                aria-selected={is_visual_active}
                                data-active={is_visual_active ? "true" : undefined}
                                className={styles["bottom-toolbar-item"]}
                                disabled={!interactive}
                                onClick={(event) => {
                                    if (pending_tap_view_id_ref.current === view.id) {
                                        pending_tap_view_id_ref.current = null
                                        suppress_next_click_ref.current = false
                                        // Commit on the next task so React does not synchronously disable
                                        // HapticContainer's <input switch> before <label> activation runs.
                                        window.setTimeout(() => {
                                            set_preview_index(null)
                                            on_view_select(view.id)
                                        }, 0)
                                        return
                                    }
                                    if (suppress_next_click_ref.current) {
                                        suppress_next_click_ref.current = false
                                        if (
                                            Math.abs(event.timeStamp - last_pointer_end_time_ref.current) <
                                            POINTER_CLICK_SUPPRESS_WINDOW_MS
                                        ) {
                                            return
                                        }
                                    }
                                    const cell_width = measure_cell_width()
                                    begin_lift(event.timeStamp, cell_width, Math.max(0, active_index) * cell_width)
                                    release_lift(event.timeStamp)
                                    if (is_committed_active) return
                                    window.setTimeout(() => on_view_select(view.id), 0)
                                }}
                            >
                                <HapticContainer disabled={!interactive || is_dragging || is_committed_active}>
                                    <span aria-hidden="true" className="absolute inset-0 rounded-full" />
                                    <span
                                        ref={(node) => {
                                            item_content_refs.current[index] = node
                                        }}
                                        style={custom_active_style}
                                        className={join_classes(
                                            styles["bottom-toolbar-item-content"],
                                            "[&_svg]:!size-[22px]",
                                            text_class
                                        )}
                                    >
                                        {view.icon}
                                        {view.label && (
                                            <span
                                                className={join_classes(
                                                    "max-w-full truncate font-medium leading-none",
                                                    view.icon
                                                        ? "text-[10px] tracking-[-0.01em]"
                                                        : "text-xs tracking-[-0.01em]"
                                                )}
                                            >
                                                {view.label}
                                            </span>
                                        )}
                                    </span>
                                </HapticContainer>
                            </button>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

function TopFloatingToolbar<T extends string>({
    views,
    active_view_id,
    visible,
    interactive,
    active_color,
    on_view_select
}: ViewSwitcherToolbarProps<T>) {
    return (
        <div
            ref={attach_touch_bubble_guard}
            className={join_classes(
                styles["viewswitcher-toolbar-top"],
                "fixed left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5",
                "bg-ui-surface-glass backdrop-blur-md",
                "rounded-full p-0.5",
                "border border-ui-border shadow-lg",
                styles["viewswitcher-toolbar"],
                !visible && styles["toolbar-hidden"]
            )}
        >
            <div className="inline-flex flex-row items-center bg-transparent! backdrop-blur-none! p-0.5 gap-0.5">
                {views.map((view) => {
                    const is_active = view.id === active_view_id
                    const custom_active_style =
                        is_active && active_color
                            ? ({
                                  "--viewswitcher-active-light": active_color.light,
                                  "--viewswitcher-active-dark": active_color.dark
                              } as CSSProperties)
                            : undefined
                    const text_class = is_active
                        ? active_color
                            ? styles["toolbar-item-active-custom"]
                            : "text-ui-label-strong"
                        : "text-ui-label-secondary"

                    return (
                        <button
                            key={view.id}
                            type="button"
                            className="focus-visible:outline-none disabled:pointer-events-none"
                            disabled={!interactive || is_active}
                            onClick={() => on_view_select(view.id)}
                        >
                            <HapticContainer>
                                <span
                                    className={join_classes(
                                        "relative align-middle inline-block px-4 overflow-hidden",
                                        "rounded-[14px]",
                                        "transition duration-300 ease-in-out hover:cursor-pointer",
                                        "w-[clamp(80px,22vw,120px)] h-7"
                                    )}
                                >
                                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap">
                                        <span
                                            style={custom_active_style}
                                            className={join_classes(
                                                "flex flex-col items-center justify-center transition-all",
                                                text_class
                                            )}
                                        >
                                            {view.icon}
                                            {view.label && (
                                                <span
                                                    className={join_classes(
                                                        view.icon
                                                            ? "text-[10px] mt-0.5 font-medium leading-none"
                                                            : "text-[10px] sm:text-xs font-semibold",
                                                        is_active && !view.icon ? "font-bold" : ""
                                                    )}
                                                >
                                                    {view.label}
                                                </span>
                                            )}
                                        </span>
                                    </span>
                                </span>
                            </HapticContainer>
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
