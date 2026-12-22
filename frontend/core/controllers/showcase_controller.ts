import { BaseController } from "@/infra"

export type ShowcaseTabId = "overview" | "overlays" | "controls" | "views"
export type ShowcaseCatalogTabId = Exclude<ShowcaseTabId, "overview">
export type ShowcaseToolbarLayout = "bottom-floating" | "top-floating"
export type ShowcaseViewportMode = "full" | "mobile"

export interface ShowcaseEventEntry {
    id: number
    timestamp: string
    source: string
    action: string
    detail?: string
}

const VALID_SHOWCASE_TABS = new Set<ShowcaseTabId>(["overview", "overlays", "controls", "views"])

export interface ShowcaseState {
    is_open: boolean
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
    is_open: false,
    active_tab: "overview",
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

function read_route_from_url(): { is_open: boolean; active_tab: ShowcaseTabId } {
    if (typeof window === "undefined") {
        return { is_open: false, active_tab: "overview" }
    }

    const params = new URLSearchParams(window.location.search)
    const is_open = params.get("view") === "showcase"
    const raw_tab = params.get("tab") as ShowcaseTabId | null
    const active_tab = raw_tab && VALID_SHOWCASE_TABS.has(raw_tab) ? raw_tab : "overview"
    return { is_open, active_tab }
}

function sync_route_to_url(is_open: boolean, active_tab: ShowcaseTabId, history_mode: "push" | "replace"): void {
    if (typeof window === "undefined") return

    const url = new URL(window.location.href)
    if (is_open) {
        url.searchParams.set("view", "showcase")
        if (active_tab === "overview") {
            url.searchParams.delete("tab")
        } else {
            url.searchParams.set("tab", active_tab)
        }
        url.hash = ""
    } else {
        url.searchParams.delete("view")
        url.searchParams.delete("tab")
    }

    const next_url = `${url.pathname}${url.search}${url.hash}`
    const current_url = `${window.location.pathname}${window.location.search}${window.location.hash}`
    if (next_url === current_url) return

    if (history_mode === "push") {
        window.history.pushState(null, "", next_url)
    } else {
        window.history.replaceState(null, "", next_url)
    }
}

function format_timestamp(date: Date): string {
    const hours = String(date.getHours()).padStart(2, "0")
    const minutes = String(date.getMinutes()).padStart(2, "0")
    const seconds = String(date.getSeconds()).padStart(2, "0")
    const millis = String(date.getMilliseconds()).padStart(3, "0")
    return `${hours}:${minutes}:${seconds}.${millis}`
}

class ShowcaseController extends BaseController<ShowcaseState, "change"> {
    protected override _state: ShowcaseState = {
        ...INITIAL_SHOWCASE_STATE,
        ...read_route_from_url()
    }
    private next_event_id = 1

    constructor() {
        super()
        if (typeof window !== "undefined") {
            window.addEventListener("popstate", () => {
                const { is_open, active_tab } = read_route_from_url()
                if (this._state.is_open === is_open && this._state.active_tab === active_tab) return

                this.update_state({
                    is_open,
                    active_tab,
                    mobile_stage_demo_id: is_open ? this._state.mobile_stage_demo_id : null,
                    is_log_open: is_open ? this._state.is_log_open : false
                })
            })
        }
    }

    public open(tab: ShowcaseTabId = "overview"): void {
        const was_open = this._state.is_open
        if (was_open && this._state.active_tab === tab) return

        this.update_state({
            is_open: true,
            active_tab: tab,
            mobile_stage_demo_id: null
        })
        sync_route_to_url(true, tab, was_open ? "replace" : "push")

        if (!was_open && typeof window !== "undefined") {
            window.scrollTo(0, 0)
        }
    }

    public close(): void {
        if (!this._state.is_open) return

        this.update_state({
            is_open: false,
            mobile_stage_demo_id: null,
            is_log_open: false
        })
        sync_route_to_url(false, "overview", "push")

        if (typeof window !== "undefined") {
            window.scrollTo(0, 0)
        }
    }

    public set_active_tab(active_tab: ShowcaseTabId): void {
        if (this._state.active_tab === active_tab) return

        this.update_state({ active_tab })
        if (this._state.is_open) {
            sync_route_to_url(true, active_tab, "replace")
        }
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
