"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { ios_uikit } from "@/infra"
import { useController, useNativeSurface } from "../../hooks"
import { HapticContainer, trigger_non_ios_haptic } from "../../feedback/HapticContainer"
import { join_classes } from "../../utils"
import { BottomToolbarSpring } from "./bottom_toolbar_spring"
import {
    INITIAL_VIEW_SWITCHER_STATE,
    resolve_host_status,
    resolve_toolbar_active_color,
    view_switcher_controller
} from "./ViewSwitcherController"
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react"
import type { UIKitEasing, UIKitNodeStyle, UIKitTransition, UIKitViewportPlacement } from "@/infra"
import type { ResolvedToolbarColor, ToolbarColor, ToolbarLayout, View, ViewSwitcherToolbarProps } from "./types"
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
const POINTER_CLICK_SUPPRESS_WINDOW_MS = 500

interface ScrubGestureSession {
    pointer_id: number
    start_x: number
    track_center_x: number
    track_width: number
    track_left: number
    track_right: number
    track_top: number
    track_bottom: number
    cell_width: number
    max_x: number
    grab_offset_x: number
    is_dragging: boolean
    current_target_index: number
    cleanup_listeners: () => void
}

function clamp_index(index: number, count: number): number {
    if (count <= 0) return -1
    return Math.max(0, Math.min(count - 1, index))
}

function client_x_to_track_x(client_x: number, track_center_x: number, track_width: number, scale_x: number): number {
    return (client_x - track_center_x) / scale_x + track_width / 2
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

function get_tab_active_appearance(
    is_active: boolean,
    active_color: ResolvedToolbarColor | null
): { style: CSSProperties | undefined; text_class: string } {
    if (!is_active) {
        return { style: undefined, text_class: "text-ui-label-secondary" }
    }
    if (!active_color) {
        return { style: undefined, text_class: "text-ui-label-strong" }
    }
    return {
        style: {
            "--viewswitcher-active-light": active_color.light,
            "--viewswitcher-active-dark": active_color.dark
        } as CSSProperties,
        text_class: styles["toolbar-item-active-custom"]
    }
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
    const [preview_index, set_preview_index] = useState<number | null>(null)
    const [is_dragging, set_is_dragging] = useState(false)

    const active_index = views.findIndex((view) => view.id === active_view_id)
    const visual_index = preview_index ?? active_index
    const tab_count = views.length

    const track_ref = useRef<HTMLDivElement | null>(null)
    const spring_ref = useRef<BottomToolbarSpring | null>(null)
    const gesture_ref = useRef<ScrubGestureSession | null>(null)
    const last_pointer_end_time_ref = useRef(-Infinity)
    const pending_tap_view_id_ref = useRef<T | null>(null)
    const last_layout_ref = useRef({ visual_index, tab_count })
    const latest_ref = useRef({ views, active_view_id, active_index, on_view_select })

    const measure_cell_width = (): number => {
        const track_el = track_ref.current
        const count = latest_ref.current.views.length
        if (!track_el || count <= 0) return 0
        const width = track_el.offsetWidth || track_el.getBoundingClientRect().width
        return width > 0 ? width / count : 0
    }

    const get_spring = (): BottomToolbarSpring => {
        if (!spring_ref.current) {
            spring_ref.current = new BottomToolbarSpring(measure_cell_width)
        }
        return spring_ref.current
    }

    const take_active_gesture = (pointer_id?: number): ScrubGestureSession | null => {
        const gesture = gesture_ref.current
        if (!gesture) return null
        if (pointer_id !== undefined && gesture.pointer_id !== pointer_id) return null

        gesture_ref.current = null
        gesture.cleanup_listeners()

        const track_el = track_ref.current
        if (track_el?.hasPointerCapture(gesture.pointer_id)) {
            track_el.releasePointerCapture(gesture.pointer_id)
        }
        return gesture
    }

    const cancel_gesture = () => {
        const had_pending_tap = pending_tap_view_id_ref.current !== null
        pending_tap_view_id_ref.current = null

        const gesture = take_active_gesture()
        if (!gesture) {
            if (had_pending_tap) {
                set_preview_index(null)
            }
            return
        }

        set_is_dragging(false)
        set_preview_index(null)
        const spring = get_spring()
        spring.release_lift()

        const cell_width = measure_cell_width()
        const current_active_index = latest_ref.current.active_index
        if (cell_width > 0 && current_active_index >= 0) {
            spring.spring_to(current_active_index * cell_width, "snap", undefined, cell_width)
        } else {
            spring.stop(true, true)
        }
    }

    const finish_gesture = (
        pointer_id: number,
        should_commit: boolean,
        timestamp: number,
        release_client_x?: number,
        release_client_y?: number,
        pointer_type?: string
    ) => {
        const gesture = take_active_gesture(pointer_id)
        if (!gesture) return

        const {
            views: current_views,
            active_view_id: current_active_view_id,
            active_index: current_active_index,
            on_view_select: select_view
        } = latest_ref.current

        const spring = get_spring()
        let within_tap_release_zone = true
        if (!gesture.is_dragging && release_client_x !== undefined && release_client_y !== undefined) {
            const inside_track =
                release_client_x >= gesture.track_left &&
                release_client_x <= gesture.track_right &&
                release_client_y >= gesture.track_top &&
                release_client_y <= gesture.track_bottom
            if (!inside_track) {
                within_tap_release_zone = false
            } else if (pointer_type === "mouse") {
                const local_x = client_x_to_track_x(
                    release_client_x,
                    gesture.track_center_x,
                    gesture.track_width,
                    spring.get_shell_scale_x()
                )
                within_tap_release_zone =
                    clamp_index(Math.floor(local_x / gesture.cell_width), current_views.length) ===
                    gesture.current_target_index
            }
        }

        const commit_intent = should_commit && within_tap_release_zone
        const target_index = commit_intent ? gesture.current_target_index : current_active_index
        const target_view = target_index >= 0 ? current_views[target_index] : undefined
        const will_switch = commit_intent && Boolean(target_view && target_view.id !== current_active_view_id)

        last_pointer_end_time_ref.current = timestamp
        set_is_dragging(false)
        spring.release_lift(should_commit ? timestamp : undefined)

        if (gesture.is_dragging) {
            pending_tap_view_id_ref.current = null
            set_preview_index(null)
            if (target_index >= 0) {
                spring.spring_to(target_index * gesture.cell_width, "snap", undefined, gesture.cell_width)
            } else {
                spring.stop(true, true)
            }
            if (will_switch && target_view) {
                select_view(target_view.id)
            }
            return
        }

        if (will_switch && target_view) {
            // Defer non-drag view switches to the native click so iOS HapticContainer activates on the tap.
            pending_tap_view_id_ref.current = target_view.id
            return
        }

        pending_tap_view_id_ref.current = null
        set_preview_index(null)
    }

    useLayoutEffect(() => {
        latest_ref.current = { views, active_view_id, active_index, on_view_select }
    })

    // Single owner for discrete slot transitions (press-down glide, external view switches,
    // cancelled/blocked press bounce-back). Tracks visual_index so committing a previewed tab
    // on long-press release (visual_index unchanged) never replays the slide animation.
    useLayoutEffect(() => {
        const prev = last_layout_ref.current
        last_layout_ref.current = { visual_index, tab_count }

        if (prev.tab_count !== tab_count) {
            cancel_gesture()
            const spring = get_spring()
            spring.stop(true, true)
            spring.targets.item_contents.length = tab_count
            return
        }

        if (prev.visual_index === visual_index || prev.visual_index < 0 || visual_index < 0) return
        if (gesture_ref.current?.is_dragging) return

        const cell_width = measure_cell_width()
        if (cell_width <= 0) return

        get_spring().spring_to(visual_index * cell_width, "snap", prev.visual_index * cell_width, cell_width)
    }, [visual_index, tab_count])

    useEffect(() => {
        if (!interactive || !visible) {
            cancel_gesture()
        }
    }, [interactive, visible])

    useEffect(() => {
        return () => {
            pending_tap_view_id_ref.current = null
            take_active_gesture()
            spring_ref.current?.dispose()
        }
    }, [])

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
        const local_x = client_x_to_track_x(event.clientX, track_center_x, track_width, current_scale_x)
        const hit_index = clamp_index(Math.floor(local_x / cell_width), tab_count)
        if (hit_index < 0) return

        const started_on_active = hit_index === active_index && active_index >= 0
        const current_slot_x = Math.max(0, active_index) * cell_width

        const on_window_pointer_up = (window_event: PointerEvent) => {
            finish_gesture(
                window_event.pointerId,
                true,
                window_event.timeStamp,
                window_event.clientX,
                window_event.clientY,
                window_event.pointerType
            )
        }
        const on_window_pointer_cancel = (window_event: PointerEvent) => {
            finish_gesture(window_event.pointerId, false, window_event.timeStamp)
        }
        window.addEventListener("pointerup", on_window_pointer_up)
        window.addEventListener("pointercancel", on_window_pointer_cancel)

        gesture_ref.current = {
            pointer_id: event.pointerId,
            start_x: event.clientX,
            track_center_x,
            track_width,
            track_left: rect.left,
            track_right: rect.right,
            track_top: rect.top,
            track_bottom: rect.bottom,
            cell_width,
            max_x: Math.max(0, (tab_count - 1) * cell_width),
            grab_offset_x: started_on_active ? local_x - current_slot_x : cell_width / 2,
            is_dragging: false,
            current_target_index: hit_index,
            cleanup_listeners: () => {
                window.removeEventListener("pointerup", on_window_pointer_up)
                window.removeEventListener("pointercancel", on_window_pointer_cancel)
            }
        }

        // Immediately lift and preview the pressed tab on touch/pointer down;
        // useLayoutEffect glides the indicator smoothly via the 1D spring before paint.
        get_spring().begin_lift(event.timeStamp, cell_width, current_slot_x)
        set_preview_index(hit_index)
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

        const spring = get_spring()
        const local_x = client_x_to_track_x(
            event.clientX,
            gesture.track_center_x,
            gesture.track_width,
            spring.get_shell_scale_x()
        )
        const raw_x = local_x - gesture.grab_offset_x
        const resisted_x = apply_edge_resistance(raw_x, 0, gesture.max_x)
        spring.spring_to(resisted_x, "drag", gesture.current_target_index * gesture.cell_width, gesture.cell_width)

        const pill_center_x = raw_x + gesture.cell_width / 2
        const next_index = clamp_index(Math.floor(pill_center_x / gesture.cell_width), tab_count)
        if (next_index >= 0 && next_index !== gesture.current_target_index) {
            gesture.current_target_index = next_index
            set_preview_index(next_index)
            trigger_selection_haptic()
        }
    }

    const handle_pointer_up = (event: ReactPointerEvent<HTMLDivElement>) => {
        finish_gesture(event.pointerId, true, event.timeStamp, event.clientX, event.clientY, event.pointerType)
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
            <div
                ref={(node) => {
                    get_spring().targets.shell = node
                }}
                className={join_classes("flex items-center", styles["bottom-toolbar-shell"])}
            >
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
                        ref={(node) => {
                            get_spring().targets.indicator = node
                        }}
                        aria-hidden="true"
                        data-hidden={visual_index < 0 ? "true" : undefined}
                        className={styles["bottom-toolbar-indicator"]}
                    >
                        <div
                            ref={(node) => {
                                get_spring().targets.indicator_pill = node
                            }}
                            className={styles["bottom-toolbar-indicator-pill"]}
                        >
                            <div
                                ref={(node) => {
                                    get_spring().targets.indicator_glow = node
                                }}
                                className={styles["bottom-toolbar-indicator-glow"]}
                            />
                        </div>
                    </div>

                    {views.map((view, index) => {
                        const is_committed_active = view.id === active_view_id
                        const is_visual_active = index === visual_index
                        const { style: custom_active_style, text_class } = get_tab_active_appearance(
                            is_visual_active,
                            active_color
                        )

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
                                        last_pointer_end_time_ref.current = -Infinity
                                        set_preview_index(null)
                                        on_view_select(view.id)
                                        return
                                    }
                                    if (last_pointer_end_time_ref.current !== -Infinity) {
                                        const elapsed = Math.abs(event.timeStamp - last_pointer_end_time_ref.current)
                                        last_pointer_end_time_ref.current = -Infinity
                                        if (elapsed < POINTER_CLICK_SUPPRESS_WINDOW_MS) {
                                            return
                                        }
                                    }
                                    const cell_width = measure_cell_width()
                                    const spring = get_spring()
                                    spring.begin_lift(
                                        event.timeStamp,
                                        cell_width,
                                        Math.max(0, active_index) * cell_width
                                    )
                                    spring.release_lift(event.timeStamp)
                                    if (is_committed_active) return
                                    on_view_select(view.id)
                                }}
                            >
                                <HapticContainer disabled={!interactive || is_dragging}>
                                    <span
                                        aria-hidden="true"
                                        className={join_classes(
                                            "absolute inset-0 rounded-full",
                                            is_committed_active && "pointer-events-none"
                                        )}
                                    />
                                </HapticContainer>
                                <span
                                    ref={(node) => {
                                        get_spring().targets.item_contents[index] = node
                                    }}
                                    style={custom_active_style}
                                    className={join_classes(
                                        styles["bottom-toolbar-item-content"],
                                        "pointer-events-none",
                                        "[&_svg]:size-5.5!",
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
                    const { style: custom_active_style, text_class } = get_tab_active_appearance(
                        is_active,
                        active_color
                    )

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
