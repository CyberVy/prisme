const MIN_LIFT_DWELL_MS = 190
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
const PILL_LIFT_SCALE_X = 0.24
const PILL_LIFT_SCALE_Y = 0.34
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

const REDUCED_MOTION_QUERY =
    typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null

function prefers_reduced_motion(): boolean {
    return REDUCED_MOTION_QUERY?.matches ?? false
}

function write_lift_scale(
    el: HTMLDivElement | null,
    lift: number,
    scale_x_delta: number,
    scale_y_delta: number,
    reduced: boolean
): void {
    if (!el) return
    if (!reduced && lift > 0.001) {
        const scale_x = (1 + lift * scale_x_delta).toFixed(4)
        const scale_y = (1 + lift * scale_y_delta).toFixed(4)
        el.style.transform = `scale(${scale_x}, ${scale_y})`
    } else if (el.style.transform !== "") {
        el.style.transform = ""
    }
}

export type SpringMode = "snap" | "drag"

export interface BottomToolbarSpringTargets {
    shell: HTMLDivElement | null
    indicator: HTMLDivElement | null
    indicator_pill: HTMLDivElement | null
    indicator_glow: HTMLDivElement | null
    item_contents: Array<HTMLSpanElement | null>
}

/**
 * Pure DOM 1D + lift spring physics animator for BottomFloatingToolbar.
 *
 * Drives indicator translation/velocity-stretch, shell & pill press-lift scaling,
 * glow opacity crossfade, and proximity-based tab lens magnification directly on
 * DOM nodes at display refresh rate without triggering React re-renders.
 */
export class BottomToolbarSpring {
    public readonly targets: BottomToolbarSpringTargets = {
        shell: null,
        indicator: null,
        indicator_pill: null,
        indicator_glow: null,
        item_contents: []
    }

    private readonly measure_cell_width: () => number
    private active = false
    private x = 0
    private vx = 0
    private target_x = 0
    private cell_width = 0
    private mode: SpringMode = "snap"
    private lift = 0
    private lift_v = 0
    private lift_target: 0 | 1 = 0
    private last_time: number | null = null
    private raf_id: number | null = null
    private lift_started_at = 0
    private lift_release_timer: number | null = null

    constructor(measure_cell_width: () => number) {
        this.measure_cell_width = measure_cell_width
    }

    public get_shell_scale_x(): number {
        return prefers_reduced_motion() ? 1 : 1 + this.lift * SHELL_LIFT_SCALE_X
    }

    public spring_to(target_x: number, mode: SpringMode, fallback_from_x?: number, cell_width?: number): void {
        this.resolve_cell_width(cell_width)

        if (prefers_reduced_motion()) {
            this.x = target_x
            this.target_x = target_x
            this.clear_item_lens_scales()
            if (mode === "drag") {
                this.stop(false)
                this.write_indicator_transform(target_x, 0)
            } else {
                this.stop(true)
            }
            return
        }

        if (!this.active && fallback_from_x !== undefined) {
            this.x = fallback_from_x
            this.vx = 0
        }
        this.target_x = target_x
        this.mode = mode
        this.vx = Math.max(-SPRING_MAX_VELOCITY_PX_S, Math.min(SPRING_MAX_VELOCITY_PX_S, this.vx))

        if (mode !== "drag" && !this.active && Math.abs(this.target_x - this.x) < SPRING_SETTLE_POS_EPSILON) {
            this.x = target_x
            return
        }

        // Synchronously anchor inline transform so React updating --active-index in the same commit never jumps.
        this.write_indicator_transform(this.x, this.vx)
        this.ensure_running()
    }

    public begin_lift(timestamp: number, cell_width?: number, fallback_x?: number): void {
        this.clear_lift_release_timer()
        this.lift_started_at = timestamp
        this.set_lift_target(1, cell_width, fallback_x, true)
    }

    public release_lift(timestamp?: number): void {
        this.clear_lift_release_timer()
        if (timestamp === undefined || prefers_reduced_motion()) {
            this.set_lift_target(0)
            return
        }

        const elapsed = Math.max(0, timestamp - this.lift_started_at)
        const remaining = MIN_LIFT_DWELL_MS - elapsed
        if (remaining <= 0) {
            this.set_lift_target(0)
            return
        }

        this.lift_release_timer = window.setTimeout(() => {
            this.lift_release_timer = null
            this.set_lift_target(0)
        }, remaining)
    }

    public stop(clear_inline_transform: boolean, reset_lift = false): void {
        if (this.raf_id !== null) {
            cancelAnimationFrame(this.raf_id)
            this.raf_id = null
        }
        this.active = false
        this.vx = 0
        this.last_time = null
        if (reset_lift) {
            this.clear_lift_release_timer()
            this.lift = 0
            this.lift_v = 0
            this.lift_target = 0
            this.write_pill_lift_visuals(0)
            this.clear_item_lens_scales()
        }
        if (clear_inline_transform && this.targets.indicator) {
            this.targets.indicator.style.transform = ""
        }
    }

    public dispose(): void {
        this.stop(false, true)
    }

    private readonly tick = (timestamp: number): void => {
        this.raf_id = null

        const raw_dt_s = this.last_time === null ? 1 / 60 : (timestamp - this.last_time) / 1000
        this.last_time = timestamp
        const clamped_dt_s = Math.min(Math.max(raw_dt_s, 0.001), SPRING_MAX_FRAME_DT_S)

        const x_stiffness = this.mode === "drag" ? DRAG_SPRING_STIFFNESS : SNAP_SPRING_STIFFNESS
        const x_damping = this.mode === "drag" ? DRAG_SPRING_DAMPING : SNAP_SPRING_DAMPING
        const lift_stiffness = this.lift_target > 0.5 ? LIFT_UP_STIFFNESS : LIFT_DOWN_STIFFNESS
        const lift_damping = this.lift_target > 0.5 ? LIFT_UP_DAMPING : LIFT_DOWN_DAMPING

        let remaining = clamped_dt_s
        while (remaining > 0) {
            const step = Math.min(remaining, SPRING_MAX_SUBSTEP_S)
            const x_accel = x_stiffness * (this.target_x - this.x) - x_damping * this.vx
            this.vx += x_accel * step
            this.x += this.vx * step

            const lift_accel = lift_stiffness * (this.lift_target - this.lift) - lift_damping * this.lift_v
            this.lift_v += lift_accel * step
            this.lift = Math.max(0, this.lift + this.lift_v * step)

            remaining -= step
        }

        const x_settled =
            this.mode !== "drag" &&
            Math.abs(this.target_x - this.x) < SPRING_SETTLE_POS_EPSILON &&
            Math.abs(this.vx) < SPRING_SETTLE_VEL_EPSILON
        const lift_settled =
            Math.abs(this.lift_target - this.lift) < LIFT_SETTLE_EPSILON &&
            Math.abs(this.lift_v) < LIFT_SETTLE_VEL_EPSILON

        if (x_settled && lift_settled) {
            this.x = this.target_x
            this.lift = this.lift_target
            this.lift_v = 0
            this.stop(true)
            this.write_pill_lift_visuals(this.lift)
            this.write_item_lens_scales(this.x, this.cell_width, this.lift)
            return
        }

        if (x_settled) {
            this.x = this.target_x
            this.vx = 0
            if (this.targets.indicator && this.targets.indicator.style.transform !== "") {
                this.write_indicator_transform(this.x, 0)
            }
        } else {
            this.write_indicator_transform(this.x, this.vx)
        }

        this.write_pill_lift_visuals(this.lift)
        this.write_item_lens_scales(this.x, this.cell_width, this.lift)
        this.raf_id = requestAnimationFrame(this.tick)
    }

    private ensure_running(): void {
        this.active = true
        if (this.raf_id === null) {
            this.last_time = null
            this.raf_id = requestAnimationFrame(this.tick)
        }
    }

    private clear_lift_release_timer(): void {
        if (this.lift_release_timer !== null) {
            window.clearTimeout(this.lift_release_timer)
            this.lift_release_timer = null
        }
    }

    private resolve_cell_width(cell_width?: number): void {
        if (cell_width !== undefined && cell_width > 0) {
            this.cell_width = cell_width
        } else if (this.cell_width <= 0) {
            this.cell_width = this.measure_cell_width()
        }
    }

    private set_lift_target(
        next_target: 0 | 1,
        cell_width?: number,
        fallback_x?: number,
        allow_retap_impulse = false
    ): void {
        this.lift_target = next_target

        if (prefers_reduced_motion()) {
            this.lift = next_target
            this.lift_v = 0
            this.write_pill_lift_visuals(next_target)
            this.clear_item_lens_scales()
            return
        }

        this.resolve_cell_width(cell_width)

        if (!this.active && fallback_x !== undefined) {
            this.x = fallback_x
            this.target_x = fallback_x
            this.vx = 0
        }

        // Inject an elastic recoil impulse when tapping an already-lifted pill
        // so rapid repeated taps produce a distinct dip-and-rebound pulse on every tap.
        if (allow_retap_impulse && next_target === 1 && this.lift > LIFT_RETAP_THRESHOLD) {
            this.lift_v = Math.min(this.lift_v, LIFT_RETAP_IMPULSE * Math.min(this.lift, 1))
        }

        if (
            Math.abs(this.lift_target - this.lift) >= LIFT_SETTLE_EPSILON ||
            Math.abs(this.lift_v) >= LIFT_SETTLE_VEL_EPSILON
        ) {
            this.ensure_running()
        }
    }

    private clear_item_lens_scales(): void {
        for (const el of this.targets.item_contents) {
            if (el && el.style.transform !== "") {
                el.style.transform = ""
            }
        }
    }

    private write_item_lens_scales(pill_x: number, cell_width: number, lift: number): void {
        if (prefers_reduced_motion() || cell_width <= 0 || lift <= 0.001) {
            this.clear_item_lens_scales()
            return
        }

        const pill_center = pill_x + cell_width / 2
        const radius = cell_width * ITEM_LENS_RADIUS_RATIO

        for (let index = 0; index < this.targets.item_contents.length; index += 1) {
            const el = this.targets.item_contents[index]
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

    private write_pill_lift_visuals(lift: number): void {
        const reduced = prefers_reduced_motion()
        write_lift_scale(this.targets.shell, lift, SHELL_LIFT_SCALE_X, SHELL_LIFT_SCALE_Y, reduced)
        write_lift_scale(this.targets.indicator_pill, lift, PILL_LIFT_SCALE_X, PILL_LIFT_SCALE_Y, reduced)

        const glow_el = this.targets.indicator_glow
        if (glow_el) {
            if (lift > 0.001) {
                glow_el.style.opacity = Math.min(1, lift).toFixed(4)
            } else if (glow_el.style.opacity !== "") {
                glow_el.style.opacity = ""
            }
        }
    }

    private write_indicator_transform(x: number, vx: number): void {
        const indicator_el = this.targets.indicator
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
}
