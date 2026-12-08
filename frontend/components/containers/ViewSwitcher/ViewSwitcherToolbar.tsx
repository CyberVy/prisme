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
import type { CSSProperties, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react"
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
const SCRUB_MAX_VELOCITY_STRETCH = 0.055

interface ScrubGestureSession {
    pointer_id: number
    start_x: number
    track_left: number
    cell_width: number
    max_x: number
    grab_offset_x: number
    is_dragging: boolean
    last_x: number
    last_time: number
    smoothed_stretch: number
    current_target_index: number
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
    const track_ref = useRef<HTMLDivElement | null>(null)
    const indicator_ref = useRef<HTMLDivElement | null>(null)
    const gesture_ref = useRef<ScrubGestureSession | null>(null)
    const cleanup_window_listeners_ref = useRef<(() => void) | null>(null)
    const suppress_next_click_ref = useRef(false)
    const suppress_reset_raf_ref = useRef<number | null>(null)
    const pending_release_flush_ref = useRef(false)

    const [scrub_index, set_scrub_index] = useState<number | null>(null)
    const [is_lifted, set_is_lifted] = useState(false)
    const [is_dragging, set_is_dragging] = useState(false)
    const [pressed_index, set_pressed_index] = useState<number | null>(null)

    const active_index = views.findIndex((view) => view.id === active_view_id)
    const visual_index = scrub_index ?? active_index
    const tab_count = views.length

    const clear_suppress_click_raf = () => {
        if (suppress_reset_raf_ref.current !== null) {
            cancelAnimationFrame(suppress_reset_raf_ref.current)
            suppress_reset_raf_ref.current = null
        }
    }

    const detach_window_listeners = () => {
        cleanup_window_listeners_ref.current?.()
        cleanup_window_listeners_ref.current = null
    }

    const cancel_gesture = () => {
        const gesture = gesture_ref.current
        if (!gesture) return
        gesture_ref.current = null
        detach_window_listeners()

        const track_el = track_ref.current
        if (track_el?.hasPointerCapture(gesture.pointer_id)) {
            track_el.releasePointerCapture(gesture.pointer_id)
        }

        if (gesture.is_dragging) {
            pending_release_flush_ref.current = true
            set_is_dragging(false)
        }
        set_is_lifted(false)
        set_scrub_index(null)
        set_pressed_index(null)
    }

    // Flush the drag-release transform right after CSS spring transition is re-enabled
    // so the indicator smoothly springs from its exact pixel drag offset into the target slot.
    useLayoutEffect(() => {
        if (is_dragging || !pending_release_flush_ref.current) return
        pending_release_flush_ref.current = false

        const indicator_el = indicator_ref.current
        if (!indicator_el) return

        indicator_el.style.transition = ""
        void indicator_el.offsetWidth
        indicator_el.style.transform = ""
        indicator_el.style.removeProperty("--drag-stretch-x")
        indicator_el.style.removeProperty("--drag-stretch-y")
    }, [is_dragging])

    useEffect(() => {
        if (!interactive || !visible) {
            cancel_gesture()
        }
    }, [interactive, visible])

    useEffect(() => {
        cancel_gesture()
    }, [tab_count])

    useEffect(() => {
        return () => {
            detach_window_listeners()
            clear_suppress_click_raf()
            gesture_ref.current = null
        }
    }, [])

    const apply_indicator_drag_transform = (
        gesture: ScrubGestureSession,
        client_x: number,
        timestamp: number
    ): number => {
        const raw_x = client_x - gesture.track_left - gesture.grab_offset_x
        const resisted_x = apply_edge_resistance(raw_x, 0, gesture.max_x)

        const dt = Math.max(timestamp - gesture.last_time, 8)
        const velocity = (resisted_x - gesture.last_x) / dt
        const raw_stretch = Math.min(Math.abs(velocity) * 0.04, SCRUB_MAX_VELOCITY_STRETCH)
        const smoothed_stretch = gesture.smoothed_stretch * 0.55 + raw_stretch * 0.45

        gesture.last_x = resisted_x
        gesture.last_time = timestamp
        gesture.smoothed_stretch = smoothed_stretch

        const indicator_el = indicator_ref.current
        if (indicator_el) {
            indicator_el.style.transform = `translate3d(${resisted_x}px, 0, 0)`
            indicator_el.style.setProperty("--drag-stretch-x", (1 + smoothed_stretch).toFixed(4))
            indicator_el.style.setProperty("--drag-stretch-y", (1 - smoothed_stretch * 0.45).toFixed(4))
        }

        const pill_center_x = raw_x + gesture.cell_width / 2
        return clamp_index(Math.floor(pill_center_x / gesture.cell_width), tab_count)
    }

    const finish_gesture = (pointer_id: number, should_commit: boolean) => {
        const gesture = gesture_ref.current
        if (!gesture || gesture.pointer_id !== pointer_id) return
        gesture_ref.current = null
        detach_window_listeners()

        const track_el = track_ref.current
        if (track_el?.hasPointerCapture(pointer_id)) {
            track_el.releasePointerCapture(pointer_id)
        }

        if (gesture.is_dragging) {
            suppress_next_click_ref.current = true
            clear_suppress_click_raf()
            suppress_reset_raf_ref.current = requestAnimationFrame(() => {
                suppress_next_click_ref.current = false
                suppress_reset_raf_ref.current = null
            })

            pending_release_flush_ref.current = true
            set_is_dragging(false)
            set_is_lifted(false)
            set_scrub_index(null)
            set_pressed_index(null)

            if (should_commit) {
                const target_view = views[gesture.current_target_index]
                if (target_view && target_view.id !== active_view_id) {
                    on_view_select(target_view.id)
                }
            }
            return
        }

        set_is_lifted(false)
        set_pressed_index(null)
    }

    const handle_pointer_down = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (!interactive || !visible || tab_count === 0) return
        if (event.pointerType === "mouse" && event.button !== 0) return
        if (gesture_ref.current !== null) return

        const track_el = track_ref.current
        if (!track_el) return

        const rect = track_el.getBoundingClientRect()
        if (rect.width <= 0) return

        const cell_width = rect.width / tab_count
        const local_x = event.clientX - rect.left
        const hit_index = clamp_index(Math.floor(local_x / cell_width), tab_count)
        const started_on_active = hit_index === active_index && active_index >= 0
        const start_pill_x = Math.max(0, active_index) * cell_width

        gesture_ref.current = {
            pointer_id: event.pointerId,
            start_x: event.clientX,
            track_left: rect.left,
            cell_width,
            max_x: Math.max(0, (tab_count - 1) * cell_width),
            grab_offset_x: started_on_active ? local_x - start_pill_x : cell_width / 2,
            is_dragging: false,
            last_x: start_pill_x,
            last_time: event.timeStamp,
            smoothed_stretch: 0,
            current_target_index: active_index
        }

        if (started_on_active) {
            set_is_lifted(true)
        } else if (hit_index >= 0) {
            set_pressed_index(hit_index)
        }

        const on_window_pointer_up = (window_event: PointerEvent) => {
            finish_gesture(window_event.pointerId, true)
        }
        const on_window_pointer_cancel = (window_event: PointerEvent) => {
            finish_gesture(window_event.pointerId, false)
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
            gesture.last_x = apply_edge_resistance(
                event.clientX - gesture.track_left - gesture.grab_offset_x,
                0,
                gesture.max_x
            )
            gesture.last_time = event.timeStamp
            const track_el = track_ref.current
            if (track_el && !track_el.hasPointerCapture(event.pointerId)) {
                try {
                    track_el.setPointerCapture(event.pointerId)
                } catch {
                    // Pointer capture may fail if pointer already lifted; window listeners remain active.
                }
            }

            const indicator_el = indicator_ref.current
            if (indicator_el) {
                indicator_el.style.transition = "none"
            }

            set_is_dragging(true)
            set_is_lifted(true)
            set_pressed_index(null)
        }

        const next_index = apply_indicator_drag_transform(gesture, event.clientX, event.timeStamp)
        if (next_index >= 0 && next_index !== gesture.current_target_index) {
            gesture.current_target_index = next_index
            set_scrub_index(next_index)
            trigger_selection_haptic()
        }
    }

    const handle_pointer_up = (event: ReactPointerEvent<HTMLDivElement>) => {
        finish_gesture(event.pointerId, true)
    }

    const handle_pointer_cancel = (event: ReactPointerEvent<HTMLDivElement>) => {
        finish_gesture(event.pointerId, false)
    }

    const handle_click_capture = (event: ReactMouseEvent<HTMLDivElement>) => {
        if (!suppress_next_click_ref.current) return
        suppress_next_click_ref.current = false
        clear_suppress_click_raf()
        event.preventDefault()
        event.stopPropagation()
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
                "fixed left-1/2 -translate-x-1/2 z-50 flex items-center",
                styles["bottom-toolbar-shell"],
                styles["viewswitcher-toolbar"],
                !visible && styles["toolbar-hidden"]
            )}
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
                onClickCapture={handle_click_capture}
            >
                <div
                    ref={indicator_ref}
                    aria-hidden="true"
                    data-dragging={is_dragging ? "true" : undefined}
                    data-lifted={is_lifted ? "true" : undefined}
                    data-hidden={visual_index < 0 ? "true" : undefined}
                    className={styles["bottom-toolbar-indicator"]}
                >
                    <div className={styles["bottom-toolbar-indicator-pill"]} />
                </div>

                {views.map((view, index) => {
                    const is_committed_active = view.id === active_view_id
                    const is_visual_active = index === visual_index
                    const is_lifted_target = is_lifted && is_visual_active
                    const is_item_pressed = !is_dragging && pressed_index === index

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
                            data-pressed={is_item_pressed ? "true" : undefined}
                            data-lifted-target={is_lifted_target ? "true" : undefined}
                            className={styles["bottom-toolbar-item"]}
                            disabled={!interactive}
                            onClick={() => {
                                if (is_committed_active) return
                                on_view_select(view.id)
                            }}
                        >
                            <HapticContainer disabled={!interactive || is_committed_active}>
                                <span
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
                                                "max-w-full truncate leading-none",
                                                view.icon
                                                    ? "text-[10px] tracking-[-0.01em]"
                                                    : "text-xs tracking-[-0.01em]",
                                                is_visual_active ? "font-semibold" : "font-medium"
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
