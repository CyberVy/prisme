"use client"

import { useState } from "react"
import {
    ChevronRight,
    Cpu,
    Eye,
    EyeOff,
    Layers,
    LayoutGrid,
    Play,
    RefreshCw,
    Send,
    SlidersHorizontal,
    Smartphone,
    X
} from "lucide-react"
import {
    AnimatedGlowText,
    Badge,
    Button,
    button_effects,
    ChoicePills,
    ListRow,
    NativeSurface,
    SectionHeader,
    Switch,
    Text,
    TextField,
    screen_switcher_controller
} from "@/components"
import { useController } from "@/components/hooks"
import { ROOT_SWITCHER_ID, showcase_controller } from "@/core/controllers"
import {
    has_ios_capability,
    ios_uikit,
    IosIPCError,
    ios_ipc_call,
    is_in_browser,
    is_in_dark,
    is_in_native,
    is_in_pwa,
    is_in_webview,
    is_ios_device,
    is_ios_ipc_available,
    is_ipad,
    is_iphone,
    is_mac,
    is_touch_device,
    version
} from "@/infra"
import { CATALOG_TAB_META, get_tab_demo_count, SHOWCASE_DEMOS } from "./catalog_registry"
import { ShowcaseCard, ShowcasePage } from "./ShowcaseLayout"

import type { ShowcaseCatalogTabId, ShowcaseToolbarLayout } from "@/core/controllers"
import type { UIKitMenuSection, UIKitSegmentedItem, UIKitViewportPlacement } from "@/infra"

type RuntimeSnapshot = {
    ios_device: boolean
    iphone: boolean
    ipad: boolean
    mac: boolean
    touch_device: boolean
    in_native: boolean
    in_pwa: boolean
    in_webview: boolean
    in_browser: boolean
    in_dark: boolean
    ios_ipc_available: boolean
    viewport: string
    dpr: number
    capabilities: string[]
}

const KNOWN_NATIVE_CAPABILITIES = [
    {
        name: "uikit",
        component: "UIKitHost",
        note: "Unified viewport & document native host"
    },
    {
        name: "uikit_liquid_glass",
        component: "UIKitHost",
        note: "iOS 26 Liquid Glass runtime & SDK"
    },
    {
        name: "uikit_tab_bar",
        component: "ScreenSwitcher",
        note: "Native UITabBar capsule widget"
    },
    {
        name: "uikit_segmented_control",
        component: "ScreenSwitcher",
        note: "Native UISegmentedControl widget"
    },
    {
        name: "uikit_menu_button",
        component: "NativeSurface",
        note: "Hosted UIButton with native UIMenu"
    },
    {
        name: "uikit_alert",
        component: "UIKitHost",
        note: "Native UIAlertController (.alert)"
    },
    {
        name: "uikit_action_sheet",
        component: "UIKitHost",
        note: "Native UIAlertController (.actionSheet)"
    },
    {
        name: "uikit_menu",
        component: "UIKitHost",
        note: "Anchored native popover menu"
    },
    {
        name: "uikit_haptic",
        component: "UIKitHost",
        note: "Native UIFeedbackGenerator haptics"
    }
] as const

const IOS_CAP_PREFIX = "iosCap_"

function read_runtime_snapshot(): RuntimeSnapshot {
    if (typeof window === "undefined") {
        return {
            ios_device: false,
            iphone: false,
            ipad: false,
            mac: false,
            touch_device: false,
            in_native: false,
            in_pwa: false,
            in_webview: false,
            in_browser: false,
            in_dark: false,
            ios_ipc_available: false,
            viewport: "0 x 0",
            dpr: 1,
            capabilities: []
        }
    }

    const handlers = window.webkit?.messageHandlers
    const capabilities = handlers
        ? Object.keys(handlers)
              .filter((key) => key.startsWith(IOS_CAP_PREFIX))
              .map((key) => key.slice(IOS_CAP_PREFIX.length))
              .sort()
        : []

    return {
        ios_device: is_ios_device(),
        iphone: is_iphone(),
        ipad: is_ipad(),
        mac: is_mac(),
        touch_device: is_touch_device(),
        in_native: is_in_native(),
        in_pwa: is_in_pwa(),
        in_webview: is_in_webview(),
        in_browser: is_in_browser(),
        in_dark: is_in_dark(),
        ios_ipc_available: is_ios_ipc_available(),
        viewport: `${window.innerWidth} x ${window.innerHeight}`,
        dpr: window.devicePixelRatio || 1,
        capabilities
    }
}

const TOOLBAR_LAYOUT_ITEMS = [
    { value: "bottom-floating", label: <span className="px-3 py-1 text-xs">Bottom Floating</span> },
    { value: "top-floating", label: <span className="px-3 py-1 text-xs">Top Floating</span> }
]

const QUICK_JUMP_TABS: { id: ShowcaseCatalogTabId; label: string; icon: typeof Layers }[] = [
    { id: "overlays", label: "Overlays", icon: Layers },
    { id: "controls", label: "Controls", icon: SlidersHorizontal },
    { id: "views", label: "Views & Containers", icon: LayoutGrid }
]

const NATIVE_SURFACE_SEGMENTS: UIKitSegmentedItem[] = [
    { id: "alpha", label: "Alpha" },
    { id: "beta", label: "Beta" },
    { id: "gamma", label: "Gamma" }
]

const NATIVE_SURFACE_MENU_SECTIONS: UIKitMenuSection[] = [
    {
        title: "Document Actions",
        items: [
            { key: "sync", label: "Sync Geometry", icon: "arrow.triangle.2.circlepath" },
            { key: "inspect", label: "Inspect Bounds", icon: "viewfinder" },
            { key: "reset", label: "Reset State", icon: "arrow.counterclockwise", tone: "destructive" }
        ]
    }
]

/** Overview tab: runtime diagnostics, iOS capability inspection, IPC probe, and root shell controls. */
function OverviewShowcase() {
    const [runtime, set_runtime] = useState<RuntimeSnapshot>(() => read_runtime_snapshot())
    const [ipc_type, set_ipc_type] = useState("system.ping")
    const [ipc_payload, set_ipc_payload] = useState("{}")
    const [ipc_result, set_ipc_result] = useState<string | null>(null)
    const [is_probing, set_is_probing] = useState(false)
    const [mount_document_surfaces, set_mount_document_surfaces] = useState(true)
    const [mount_placement_surface, set_mount_placement_surface] = useState(false)
    const [document_segment, set_document_segment] = useState("alpha")
    const [placement_segment, set_placement_segment] = useState("alpha")
    const [document_menu_key, set_document_menu_key] = useState("sync")
    const [keyboard_probe_text, set_keyboard_probe_text] = useState("")

    const toolbar_layout = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.toolbar_layout
    })
    const is_overview_interactive = useController(showcase_controller, {
        events: "change",
        selector: (state) =>
            state.active_tab === "overview" && !state.is_log_open && state.mobile_stage_demo_id === null
    })
    const is_toolbar_hidden = useController(screen_switcher_controller, {
        events: "change",
        selector: (state) => state.is_toolbar_hidden
    })
    const is_root_transitioning = useController(screen_switcher_controller, {
        events: "change",
        selector: (state) => state.instances[ROOT_SWITCHER_ID]?.is_transitioning ?? false
    })
    const can_mount_native_surfaces = is_overview_interactive && !is_root_transitioning

    const demo_viewport_placement: UIKitViewportPlacement =
        toolbar_layout === "bottom-floating"
            ? {
                  anchor: "top-center",
                  insets: { top: 12 },
                  safe_area: { top: 12 },
                  size: { height: 38 }
              }
            : {
                  anchor: "bottom-center",
                  insets: { bottom: 24 },
                  size: { height: 38 }
              }

    const refresh_runtime = () => {
        const next_snapshot = read_runtime_snapshot()
        set_runtime(next_snapshot)
        showcase_controller.log(
            "Runtime",
            "refresh",
            `viewport=${next_snapshot.viewport} caps=${next_snapshot.capabilities.length}`
        )
    }

    const run_ipc_probe = async () => {
        const trimmed_type = ipc_type.trim()
        if (!trimmed_type) return

        let parsed_payload: Record<string, unknown> = {}
        try {
            const raw = ipc_payload.trim()
            if (raw) {
                const parsed = JSON.parse(raw) as unknown
                if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
                    throw new Error("Payload must be a JSON object")
                }
                parsed_payload = parsed as Record<string, unknown>
            }
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err)
            set_ipc_result(`INVALID_JSON: ${message}`)
            showcase_controller.log("IosIPC", "parse_error", message)
            return
        }

        set_is_probing(true)
        showcase_controller.log("IosIPC", "call", `${trimmed_type} ${JSON.stringify(parsed_payload)}`)
        try {
            const response = await ios_ipc_call({ type: trimmed_type, payload: parsed_payload, delay: 4000 })
            const formatted = JSON.stringify(response ?? null)
            set_ipc_result(`OK: ${formatted}`)
            showcase_controller.log("IosIPC", "resolved", `${trimmed_type} -> ${formatted}`)
        } catch (err) {
            const formatted =
                err instanceof IosIPCError
                    ? `${err.code}: ${err.message}`
                    : err instanceof Error
                      ? err.message
                      : String(err)
            set_ipc_result(formatted)
            showcase_controller.log("IosIPC", "rejected", `${trimmed_type} -> ${formatted}`)
        } finally {
            set_is_probing(false)
        }
    }

    const runtime_flags: { label: string; active: boolean }[] = [
        { label: "iOS Device", active: runtime.ios_device },
        { label: "iPhone", active: runtime.iphone },
        { label: "iPad", active: runtime.ipad },
        { label: "macOS", active: runtime.mac },
        { label: "Touch", active: runtime.touch_device },
        { label: "Native Shell", active: runtime.in_native },
        { label: "PWA", active: runtime.in_pwa },
        { label: "WebView", active: runtime.in_webview },
        { label: "Browser", active: runtime.in_browser },
        { label: "Dark Mode", active: runtime.in_dark }
    ]

    const extra_capabilities = runtime.capabilities.filter(
        (cap) => !KNOWN_NATIVE_CAPABILITIES.some((known) => known.name === cap)
    )

    return (
        <ShowcasePage
            eyebrow={`PRISME UI PLAYGROUND / V${version}`}
            title="Component Workbench"
            description="Interactive playground and iOS native bridge diagnostic console built directly on Prisme UI primitives."
        >
            <ShowcaseCard
                title="Component Catalog"
                description="Every primitive opens in its own dedicated full-space stage with live controls and viewport preview."
                badge={
                    <Badge tone="solid" shape="pill" mono>
                        {SHOWCASE_DEMOS.length} STAGES
                    </Badge>
                }
            >
                <div className="grid gap-4 sm:grid-cols-3">
                    {QUICK_JUMP_TABS.map(({ id, label, icon: Icon }) => {
                        const tab_meta = CATALOG_TAB_META[id]
                        const count = get_tab_demo_count(id)
                        return (
                            <button
                                key={id}
                                type="button"
                                onClick={() => {
                                    screen_switcher_controller.switch_screen(id, ROOT_SWITCHER_ID)
                                    showcase_controller.log("ScreenSwitcher", "switch_screen", id)
                                }}
                                className="flex cursor-pointer flex-col justify-between gap-4 rounded-2xl border border-ui-border bg-background p-4 text-left transition-colors hover:bg-ui-fill-subtle"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-ui-border bg-ui-fill-faint text-ui-label">
                                        <Icon size={16} />
                                    </div>
                                    <Badge tone="subtle" shape="pill" mono>
                                        {count}
                                    </Badge>
                                </div>
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <Text as="div" variant="headline">
                                            {label}
                                        </Text>
                                        <ChevronRight size={14} className="text-ui-label-tertiary" />
                                    </div>
                                    <Text as="p" variant="caption" tone="secondary" className="mt-1 line-clamp-2">
                                        {tab_meta.description}
                                    </Text>
                                </div>
                            </button>
                        )
                    })}
                </div>
            </ShowcaseCard>

            <ShowcaseCard
                title="Runtime Environment"
                description="Live platform detection and iOS IPC bridge state reported by frontend/infra."
                badge={
                    <Badge tone={runtime.ios_ipc_available ? "solid" : "subtle"} shape="pill" mono>
                        {runtime.ios_ipc_available ? "IOS IPC READY" : "WEB FALLBACK"}
                    </Badge>
                }
                actions={
                    <Button
                        variant="outline"
                        size="xs"
                        shape="pill"
                        motion="glass"
                        click_effect={button_effects.spin(360)}
                        onClick={refresh_runtime}
                        className="gap-1.5"
                    >
                        <RefreshCw size={12} />
                        <span>Refresh</span>
                    </Button>
                }
            >
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-ui-border bg-background px-3.5 py-3">
                        <Text as="div" variant="overline" tone="tertiary" mono>
                            Viewport
                        </Text>
                        <Text as="div" variant="headline" mono className="mt-1">
                            {runtime.viewport}
                        </Text>
                    </div>
                    <div className="rounded-2xl border border-ui-border bg-background px-3.5 py-3">
                        <Text as="div" variant="overline" tone="tertiary" mono>
                            Pixel Ratio
                        </Text>
                        <Text as="div" variant="headline" mono className="mt-1">
                            {runtime.dpr}x
                        </Text>
                    </div>
                    <div className="col-span-2 rounded-2xl border border-ui-border bg-background px-3.5 py-3 sm:col-span-1">
                        <Text as="div" variant="overline" tone="tertiary" mono>
                            Bridge Status
                        </Text>
                        <div className="mt-1 flex items-center gap-2">
                            <AnimatedGlowText
                                text={runtime.ios_ipc_available ? "Native Bridge Active" : "Standard Web Runtime"}
                                className="text-sm font-semibold"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">
                    {runtime_flags.map((flag) => (
                        <Badge
                            key={flag.label}
                            tone={flag.active ? "solid" : "subtle"}
                            shape="pill"
                            mono
                            className="px-2.5 py-1"
                        >
                            {flag.label}: {flag.active ? "YES" : "NO"}
                        </Badge>
                    ))}
                </div>
            </ShowcaseCard>

            <ShowcaseCard
                title="iOS Native Capabilities"
                description="Inspects window.webkit.messageHandlers for registered iosCap_* handlers used by native UI adapters."
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {runtime.capabilities.length} detected
                    </Badge>
                }
            >
                <div className="flex flex-col divide-y divide-ui-separator overflow-hidden rounded-2xl border border-ui-border bg-background p-1.5">
                    {KNOWN_NATIVE_CAPABILITIES.map((cap) => {
                        const available = has_ios_capability(cap.name)
                        return (
                            <ListRow
                                key={cap.name}
                                size="sm"
                                leading={<Smartphone size={16} className="text-ui-label-secondary" />}
                                title={cap.component}
                                subtitle={`${cap.name} — ${cap.note}`}
                                trailing={
                                    <Badge tone={available ? "solid" : "subtle"} shape="pill" mono>
                                        {available ? "NATIVE" : "WEB"}
                                    </Badge>
                                }
                            />
                        )
                    })}

                    {extra_capabilities.map((cap) => (
                        <ListRow
                            key={cap}
                            size="sm"
                            leading={<Cpu size={16} className="text-ui-label-secondary" />}
                            title={cap}
                            subtitle="Dynamically discovered iosCap_* handler"
                            trailing={
                                <Badge tone="solid" shape="pill" mono>
                                    NATIVE
                                </Badge>
                            }
                        />
                    ))}
                </div>
            </ShowcaseCard>

            <ShowcaseCard
                title="iOS IPC Probe"
                description="Send an ad-hoc ios_ipc_call({ type, payload }) to test native message handlers and error codes."
            >
                <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                    <TextField
                        value={ipc_type}
                        on_change={set_ipc_type}
                        placeholder="Message type (e.g. alert.show)"
                        clear_label="Clear type"
                        clear_icon={<X size={14} />}
                        on_submit={() => {
                            void run_ipc_probe()
                        }}
                    />
                    <TextField
                        value={ipc_payload}
                        on_change={set_ipc_payload}
                        placeholder='JSON payload (e.g. {"title":"Hi"})'
                        clear_label="Clear payload"
                        clear_icon={<X size={14} />}
                        on_submit={() => {
                            void run_ipc_probe()
                        }}
                    />
                    <Button
                        variant="primary"
                        size="md"
                        disabled={is_probing || !ipc_type.trim()}
                        onClick={() => {
                            void run_ipc_probe()
                        }}
                        className="gap-1.5"
                    >
                        <Send size={13} />
                        <span>{is_probing ? "Sending..." : "Invoke"}</span>
                    </Button>
                </div>

                {ipc_result && (
                    <div className="rounded-2xl border border-ui-border bg-background px-3.5 py-2.5">
                        <Text as="div" variant="caption" tone="secondary" mono className="break-all">
                            {ipc_result}
                        </Text>
                    </div>
                )}
            </ShowcaseCard>

            <ShowcaseCard
                title="NativeSurface Hosting"
                description="Verifies root-scroll document surfaces (hosted in webView.scrollView) and screen-pinned viewport placement surfaces."
                badge={
                    <Badge tone={ios_uikit.is_available() ? "solid" : "subtle"} shape="pill" mono>
                        {ios_uikit.is_available() ? "IOS UIKIT" : "WEB FALLBACK"}
                    </Badge>
                }
            >
                <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ui-border bg-background px-4 py-3">
                        <div>
                            <Text as="div" variant="body" weight="medium">
                                Document Space Surfaces
                            </Text>
                            <Text as="div" variant="caption" tone="secondary">
                                Mounted inside webView.scrollView for 0-lag scrolling, rubber-band, and keyboard pan
                            </Text>
                        </div>
                        <Switch
                            checked={mount_document_surfaces}
                            on_change={(checked) => {
                                set_mount_document_surfaces(checked)
                                showcase_controller.log("NativeSurface", "toggle_document", String(checked))
                            }}
                        />
                    </div>

                    <div className="flex flex-col gap-3 rounded-2xl border border-ui-border bg-background p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <Text variant="callout" weight="semibold">
                                Document SegmentedControl
                            </Text>
                            <Badge tone="subtle" shape="pill" mono>
                                space=&quot;document&quot; · {document_segment}
                            </Badge>
                        </div>
                        <div className="mx-auto w-full max-w-67 rounded-xl border border-dashed border-ui-label-tertiary/60 p-1">
                            <NativeSurface
                                id="overview-document-segmented"
                                kind="segmented_control"
                                enabled={can_mount_native_surfaces && mount_document_surfaces}
                                space="document"
                                size_mode="exact"
                                props={{
                                    items: NATIVE_SURFACE_SEGMENTS,
                                    active_id: document_segment,
                                    apportions_by_content: false
                                }}
                                on_event={(event) => {
                                    if (event.type !== "select" || !event.payload.id) return
                                    set_document_segment(event.payload.id)
                                    showcase_controller.log("NativeSurface", "document_segmented", event.payload.id)
                                }}
                                className="h-9 w-full"
                                fallback={
                                    <div className="flex h-9 w-full items-center gap-1 rounded-lg bg-ui-fill-faint p-1">
                                        {NATIVE_SURFACE_SEGMENTS.map((item) => {
                                            const is_active = item.id === document_segment
                                            return (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    onClick={() => {
                                                        set_document_segment(item.id)
                                                        showcase_controller.log(
                                                            "NativeSurface",
                                                            "document_segmented",
                                                            item.id
                                                        )
                                                    }}
                                                    className={
                                                        is_active
                                                            ? "flex-1 rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background"
                                                            : "flex-1 rounded-md px-2 py-1 text-xs font-medium text-ui-label-secondary"
                                                    }
                                                >
                                                    {item.label}
                                                </button>
                                            )
                                        })}
                                    </div>
                                }
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ui-border bg-background p-4">
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                            <Text variant="callout" weight="semibold">
                                Document MenuButton
                            </Text>
                            <Text variant="caption" tone="secondary">
                                Participates in flex layout and scrolls natively with the page. Active:{" "}
                                {document_menu_key}
                            </Text>
                        </div>
                        <div className="shrink-0 rounded-xl border border-dashed border-ui-label-tertiary/60 p-1">
                            <NativeSurface
                                id="overview-document-menu-button"
                                kind="menu_button"
                                enabled={can_mount_native_surfaces && mount_document_surfaces}
                                space="document"
                                size_mode="exact"
                                props={{
                                    title: "Document Actions",
                                    selected_key: document_menu_key,
                                    sections: NATIVE_SURFACE_MENU_SECTIONS,
                                    transparent: false,
                                    style: "gray",
                                    label: "Actions",
                                    icon: "ellipsis.circle"
                                }}
                                on_event={(event) => {
                                    if (event.type !== "select") return
                                    set_document_menu_key(event.payload.key)
                                    showcase_controller.log("NativeSurface", "document_menu", event.payload.key)
                                }}
                                className="h-9 w-31"
                                fallback={
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        shape="rounded"
                                        onClick={() => {
                                            const next = document_menu_key === "sync" ? "inspect" : "sync"
                                            set_document_menu_key(next)
                                            showcase_controller.log("NativeSurface", "document_menu_fallback", next)
                                        }}
                                        className="w-31"
                                    >
                                        Actions ({document_menu_key})
                                    </Button>
                                }
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 rounded-2xl border border-ui-border bg-background p-4">
                        <Text variant="caption" tone="secondary">
                            Focus this field on iOS to pop up the keyboard and verify that both document surfaces scroll
                            in lockstep with their dashed frames while viewport placement stays pinned to the screen.
                        </Text>
                        <TextField
                            value={keyboard_probe_text}
                            on_change={set_keyboard_probe_text}
                            placeholder="Tap to test iOS keyboard + document scroll..."
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ui-border bg-background px-4 py-3">
                        <div>
                            <Text as="div" variant="body" weight="medium">
                                Viewport Placement Surface
                            </Text>
                            <Text as="div" variant="caption" tone="secondary">
                                Headless placement anchored to the opposite edge ({demo_viewport_placement.anchor}) ·{" "}
                                {placement_segment}
                            </Text>
                        </div>
                        <Switch
                            checked={mount_placement_surface}
                            on_change={(checked) => {
                                set_mount_placement_surface(checked)
                                showcase_controller.log("NativeSurface", "toggle_placement", String(checked))
                            }}
                        />
                    </div>
                </div>

                <NativeSurface
                    id="overview-viewport-placement-segmented"
                    kind="segmented_control"
                    enabled={can_mount_native_surfaces && mount_placement_surface}
                    space="viewport"
                    placement={demo_viewport_placement}
                    size_mode="intrinsic-width"
                    props={{
                        items: NATIVE_SURFACE_SEGMENTS,
                        active_id: placement_segment,
                        apportions_by_content: true
                    }}
                    on_event={(event) => {
                        if (event.type !== "select" || !event.payload.id) return
                        set_placement_segment(event.payload.id)
                        showcase_controller.log("NativeSurface", "viewport_placement", event.payload.id)
                    }}
                />
            </ShowcaseCard>

            <ShowcaseCard
                title="Root ScreenSwitcher Shell"
                description="Controls the active root ScreenSwitcher hosting this app, including native toolbar sync."
                badge={
                    <Badge
                        tone={
                            (
                                toolbar_layout === "top-floating"
                                    ? ios_uikit.has_liquid_glass() && ios_uikit.views.supports("segmented_control")
                                    : ios_uikit.views.supports("tab_bar")
                            )
                                ? "solid"
                                : "subtle"
                        }
                        shape="pill"
                        mono
                    >
                        {(
                            toolbar_layout === "top-floating"
                                ? ios_uikit.has_liquid_glass() && ios_uikit.views.supports("segmented_control")
                                : ios_uikit.views.supports("tab_bar")
                        )
                            ? "NATIVE TOOLBAR"
                            : "WEB TOOLBAR"}
                    </Badge>
                }
            >
                <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ui-border bg-background px-4 py-3">
                        <div>
                            <Text as="div" variant="body" weight="medium">
                                Toolbar Layout
                            </Text>
                            <Text as="div" variant="caption" tone="secondary">
                                Switch between bottom and top floating capsule layouts
                            </Text>
                        </div>
                        <ChoicePills
                            options={TOOLBAR_LAYOUT_ITEMS}
                            value={toolbar_layout}
                            on_change={(next) => {
                                if (next) {
                                    showcase_controller.set_toolbar_layout(next as ShowcaseToolbarLayout)
                                }
                            }}
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ui-border bg-background px-4 py-3">
                        <div className="flex items-center gap-2.5">
                            {is_toolbar_hidden ? (
                                <EyeOff size={16} className="text-ui-label-secondary" />
                            ) : (
                                <Eye size={16} className="text-ui-label-secondary" />
                            )}
                            <div>
                                <Text as="div" variant="body" weight="medium">
                                    Hide Global Toolbar
                                </Text>
                                <Text as="div" variant="caption" tone="secondary">
                                    Calls screen_switcher_controller.hide_toolbar() / show_toolbar()
                                </Text>
                            </div>
                        </div>
                        <Switch
                            checked={is_toolbar_hidden}
                            on_change={(checked) => {
                                if (checked) {
                                    screen_switcher_controller.hide_toolbar()
                                    showcase_controller.log("ScreenSwitcher", "hide_toolbar")
                                } else {
                                    screen_switcher_controller.show_toolbar()
                                    showcase_controller.log("ScreenSwitcher", "show_toolbar")
                                }
                            }}
                        />
                    </div>

                    <div className="flex flex-col gap-2.5">
                        <SectionHeader title="Imperative Navigation & Launch" />
                        <div className="flex flex-wrap gap-2.5">
                            {QUICK_JUMP_TABS.map(({ id, label, icon: Icon }) => (
                                <Button
                                    key={id}
                                    variant="secondary"
                                    size="sm"
                                    shape="pill"
                                    motion="glass"
                                    onClick={() => {
                                        screen_switcher_controller.switch_screen(id, ROOT_SWITCHER_ID)
                                        showcase_controller.log("ScreenSwitcher", "switch_screen", id)
                                    }}
                                    className="gap-1.5"
                                >
                                    <Icon size={13} />
                                    <span>Jump to {label}</span>
                                </Button>
                            ))}
                            <Button
                                variant="outline"
                                size="sm"
                                shape="pill"
                                motion="glass"
                                click_effect={button_effects.bounce(1, 1.15)}
                                onClick={() => showcase_controller.replay_launch_animation()}
                                className="gap-1.5"
                            >
                                <Play size={13} />
                                <span>Replay Launch Animation</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </ShowcaseCard>
        </ShowcasePage>
    )
}

export { OverviewShowcase }
