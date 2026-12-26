import { BaseController } from "@/infra"

export const ROOT_SWITCHER_ID = "root-app"

export type ShowcaseTabId = "home" | "overview" | "overlays" | "controls" | "views"
export type ShowcaseCatalogTabId = Exclude<ShowcaseTabId, "home" | "overview">
export type ShowcaseToolbarLayout = "bottom-floating" | "top-floating"
export type ShowcaseViewportMode = "full" | "mobile"

export interface ShowcaseEventEntry {
    id: number
    timestamp: string
    source: string
    action: string
    detail?: string
}

export interface ShowcaseState {
    active_tab: ShowcaseTabId
    events: ShowcaseEventEntry[]
    is_log_open: boolean
    toolbar_layout: ShowcaseToolbarLayout
    launch_replay_token: number
    selected_demo_by_tab: Record<ShowcaseCatalogTabId, string | null>
    mobile_stage_demo_id: string | null
    stage_viewport_mode: ShowcaseViewportMode
}

const MAX_EVENT_LOG_ENTRIES = 60

export const INITIAL_SHOWCASE_STATE: ShowcaseState = {
    active_tab: "home",
    events: [],
    is_log_open: false,
    toolbar_layout: "bottom-floating",
    launch_replay_token: 0,
    selected_demo_by_tab: {
        overlays: null,
        controls: null,
        views: null
    },
    mobile_stage_demo_id: null,
    stage_viewport_mode: "full"
}

function format_timestamp(date: Date): string {
    const hours = String(date.getHours()).padStart(2, "0")
    const minutes = String(date.getMinutes()).padStart(2, "0")
    const seconds = String(date.getSeconds()).padStart(2, "0")
    const millis = String(date.getMilliseconds()).padStart(3, "0")
    return `${hours}:${minutes}:${seconds}.${millis}`
}

class ShowcaseController extends BaseController<ShowcaseState, "change"> {
    protected override _state: ShowcaseState = INITIAL_SHOWCASE_STATE
    private next_event_id = 1

    public set_active_tab(active_tab: ShowcaseTabId): void {
        if (this._state.active_tab === active_tab) return

        this.update_state({
            active_tab,
            mobile_stage_demo_id: null
        })
        this.log("ScreenSwitcher", "screen_change", active_tab)
    }

    public log(source: string, action: string, detail?: string): void {
        const entry: ShowcaseEventEntry = {
            id: this.next_event_id++,
            timestamp: format_timestamp(new Date()),
            source,
            action,
            detail
        }

        const next_events = [entry, ...this._state.events].slice(0, MAX_EVENT_LOG_ENTRIES)
        this.update_state({ events: next_events })
    }

    public clear_logs(): void {
        if (this._state.events.length === 0) return
        this.update_state({ events: [] })
    }

    public set_log_open(is_open: boolean): void {
        if (this._state.is_log_open === is_open) return
        this.update_state({ is_log_open: is_open })
    }

    public set_toolbar_layout(toolbar_layout: ShowcaseToolbarLayout): void {
        if (this._state.toolbar_layout === toolbar_layout) return
        this.update_state({ toolbar_layout })
        this.log("ScreenSwitcher", "toolbar_layout", toolbar_layout)
    }

    public replay_launch_animation(): void {
        this.update_state({ launch_replay_token: this._state.launch_replay_token + 1 })
        this.log("LaunchAnimation", "replay")
    }

    public select_demo(tab: ShowcaseCatalogTabId, demo_id: string, open_mobile_stage = false): void {
        const current_selected = this._state.selected_demo_by_tab[tab]
        const next_mobile_id = open_mobile_stage ? demo_id : this._state.mobile_stage_demo_id

        if (current_selected === demo_id && this._state.mobile_stage_demo_id === next_mobile_id) {
            return
        }

        this.update_state({
            selected_demo_by_tab: {
                ...this._state.selected_demo_by_tab,
                [tab]: demo_id
            },
            mobile_stage_demo_id: next_mobile_id
        })
    }

    public close_mobile_stage(): void {
        if (this._state.mobile_stage_demo_id === null) return
        this.update_state({ mobile_stage_demo_id: null })
    }

    public set_stage_viewport_mode(stage_viewport_mode: ShowcaseViewportMode): void {
        if (this._state.stage_viewport_mode === stage_viewport_mode) return
        this.update_state({ stage_viewport_mode })
    }
}

export const showcase_controller = new ShowcaseController()
