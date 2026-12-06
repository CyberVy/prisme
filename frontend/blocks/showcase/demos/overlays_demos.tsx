"use client"

import { useState } from "react"
import {
    Bell,
    Check,
    Copy,
    Download,
    ExternalLink,
    Layers,
    Maximize2,
    MoreHorizontal,
    Pin,
    Share2,
    Sparkles,
    Trash2,
    X
} from "lucide-react"
import {
    ActionSheet,
    Alert,
    Badge,
    Button,
    ChoicePills,
    ContextMenu,
    FullscreenSheet,
    Menu,
    Modal,
    Popover,
    Switch,
    Text,
    Transition
} from "@/components"
import { showcase_controller } from "@/core/controllers"
import { StageCanvas, StageControlRow, StageControls } from "../ShowcaseLayout"

import type { ActionSheetAction, MenuSection, TransitionStyle } from "@/components"

/** Dedicated Alert stage covering basic confirm, validated text field, and multi-action dialogs. */
function AlertDemo() {
    const [basic_alert_open, set_basic_alert_open] = useState(false)
    const [prompt_alert_open, set_prompt_alert_open] = useState(false)
    const [multi_alert_open, set_multi_alert_open] = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="flex flex-col justify-between gap-5 rounded-2xl border border-ui-border bg-background p-5">
                        <div>
                            <Text as="div" variant="headline">
                                Basic Confirm
                            </Text>
                            <Text as="p" variant="caption" tone="secondary" className="mt-1">
                                Two-action confirmation with backdrop dismissal and Escape key handling.
                            </Text>
                        </div>
                        <Button
                            variant="primary"
                            size="md"
                            onClick={() => {
                                set_basic_alert_open(true)
                                showcase_controller.log("Alert", "open", "basic")
                            }}
                        >
                            Present Alert
                        </Button>
                    </div>

                    <div className="flex flex-col justify-between gap-5 rounded-2xl border border-ui-border bg-background p-5">
                        <div>
                            <Text as="div" variant="headline">
                                Input & Validation
                            </Text>
                            <Text as="p" variant="caption" tone="secondary" className="mt-1">
                                Embedded TextField that disables Save on blank input and submits on Enter.
                            </Text>
                        </div>
                        <Button
                            variant="secondary"
                            size="md"
                            onClick={() => {
                                set_prompt_alert_open(true)
                                showcase_controller.log("Alert", "open", "text_field")
                            }}
                        >
                            Present Prompt
                        </Button>
                    </div>

                    <div className="flex flex-col justify-between gap-5 rounded-2xl border border-ui-border bg-background p-5">
                        <div>
                            <Text as="div" variant="headline">
                                Multi-Action Body
                            </Text>
                            <Text as="p" variant="caption" tone="secondary" className="mt-1">
                                Three actions with multi-paragraph message layout and hierarchy.
                            </Text>
                        </div>
                        <Button
                            variant="outline"
                            size="md"
                            onClick={() => {
                                set_multi_alert_open(true)
                                showcase_controller.log("Alert", "open", "multi_action")
                            }}
                        >
                            Present 3 Actions
                        </Button>
                    </div>
                </div>
            </StageCanvas>

            <Alert
                open={basic_alert_open}
                on_close={() => {
                    set_basic_alert_open(false)
                    showcase_controller.log("Alert", "close", "basic")
                }}
                title="Confirm Action"
                message="Verify backdrop dismissal, Escape key handling, and primary button focus."
                actions={[
                    {
                        key: "cancel",
                        label: "Cancel",
                        on_click: () => showcase_controller.log("Alert", "action", "basic:cancel")
                    },
                    {
                        key: "confirm",
                        label: "Continue",
                        primary: true,
                        on_click: () => showcase_controller.log("Alert", "action", "basic:confirm")
                    }
                ]}
            />

            <Alert
                open={prompt_alert_open}
                on_close={() => {
                    set_prompt_alert_open(false)
                    showcase_controller.log("Alert", "close", "text_field")
                }}
                title="Rename Workspace"
                message="Primary action stays disabled until non-whitespace text is entered. Press Enter to submit."
                text_field={{
                    placeholder: "Enter workspace name...",
                    initial_value: "Prisme",
                    clear_label: "Clear name",
                    clear_icon: <X size={14} />
                }}
                actions={[
                    {
                        key: "cancel",
                        label: "Cancel",
                        on_click: () => showcase_controller.log("Alert", "action", "text_field:cancel")
                    },
                    {
                        key: "save",
                        label: "Save",
                        primary: true,
                        is_disabled: (text) => text.trim().length === 0,
                        on_click: (text) => showcase_controller.log("Alert", "submit", `value="${text.trim()}"`)
                    }
                ]}
            />

            <Alert
                open={multi_alert_open}
                on_close={() => {
                    set_multi_alert_open(false)
                    showcase_controller.log("Alert", "close", "multi_action")
                }}
                title="Unpublished Draft"
                message={
                    "You have local changes that have not been synchronized with the native bridge.\n\nChoose whether to discard, keep editing, or publish now."
                }
                actions={[
                    {
                        key: "discard",
                        label: "Discard",
                        on_click: () => showcase_controller.log("Alert", "action", "multi:discard")
                    },
                    {
                        key: "later",
                        label: "Later",
                        on_click: () => showcase_controller.log("Alert", "action", "multi:later")
                    },
                    {
                        key: "publish",
                        label: "Publish",
                        primary: true,
                        on_click: () => showcase_controller.log("Alert", "action", "multi:publish")
                    }
                ]}
            />
        </div>
    )
}

/** Dedicated ActionSheet stage covering standard actions, stay-open toggles, and disabled rows. */
function ActionSheetDemo() {
    const [standard_sheet_open, set_standard_sheet_open] = useState(false)
    const [edge_sheet_open, set_edge_sheet_open] = useState(false)
    const [sheet_pinned, set_sheet_pinned] = useState(false)

    const standard_sheet_actions: ActionSheetAction[] = [
        {
            key: "share",
            label: "Share Link",
            description: "Copy public URL or invoke system share",
            icon: <Share2 size={16} />,
            on_click: () => showcase_controller.log("ActionSheet", "select", "share")
        },
        {
            key: "download",
            label: "Download Offline Copy",
            description: "Save package to local storage",
            icon: <Download size={16} />,
            badge: (
                <Badge tone="subtle" shape="pill" mono>
                    12 MB
                </Badge>
            ),
            on_click: () => showcase_controller.log("ActionSheet", "select", "download")
        },
        {
            key: "delete",
            label: "Remove Item",
            description: "Destructive action styling & haptic check",
            icon: <Trash2 size={16} />,
            tone: "destructive",
            on_click: () => showcase_controller.log("ActionSheet", "select", "delete")
        }
    ]

    const edge_sheet_actions: ActionSheetAction[] = [
        {
            key: "toggle-pin",
            label: sheet_pinned ? "Unpin from Top" : "Pin to Top",
            description: "close_on_click={false} keeps sheet open while updating state",
            icon: <Pin size={16} />,
            trailing: sheet_pinned ? <Check size={15} /> : undefined,
            close_on_click: false,
            on_click: () => {
                const next = !sheet_pinned
                set_sheet_pinned(next)
                showcase_controller.log("ActionSheet", "toggle_pin", `pinned=${next}`)
            }
        },
        {
            key: "disabled",
            label: "Restricted Native Action",
            description: "Disabled row cannot be clicked or emit haptics",
            icon: <Bell size={16} />,
            disabled: true
        }
    ]

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col justify-between gap-5 rounded-2xl border border-ui-border bg-background p-5">
                        <div>
                            <Text as="div" variant="headline">
                                Standard ActionSheet
                            </Text>
                            <Text as="p" variant="caption" tone="secondary" className="mt-1">
                                Bottom-anchored list with grabber handle, icons, badges, destructive row, and cancel
                                button.
                            </Text>
                        </div>
                        <Button
                            variant="primary"
                            size="md"
                            onClick={() => {
                                set_standard_sheet_open(true)
                                showcase_controller.log("ActionSheet", "open", "standard")
                            }}
                        >
                            Open Standard Sheet
                        </Button>
                    </div>

                    <div className="flex flex-col justify-between gap-5 rounded-2xl border border-ui-border bg-background p-5">
                        <div>
                            <div className="flex items-center justify-between gap-2">
                                <Text as="div" variant="headline">
                                    Stay-Open & Disabled
                                </Text>
                                <Badge tone={sheet_pinned ? "solid" : "subtle"} shape="pill" mono>
                                    {sheet_pinned ? "PINNED" : "UNPINNED"}
                                </Badge>
                            </div>
                            <Text as="p" variant="caption" tone="secondary" className="mt-1">
                                Tests live state updates with close_on_click=false alongside disabled rows.
                            </Text>
                        </div>
                        <Button
                            variant="secondary"
                            size="md"
                            onClick={() => {
                                set_edge_sheet_open(true)
                                showcase_controller.log("ActionSheet", "open", "stay_open_and_disabled")
                            }}
                        >
                            Open Edge Cases
                        </Button>
                    </div>
                </div>
            </StageCanvas>

            <ActionSheet
                open={standard_sheet_open}
                on_close={() => {
                    set_standard_sheet_open(false)
                    showcase_controller.log("ActionSheet", "close", "standard")
                }}
                title="Item Options"
                message="Select an action to verify callback delivery and safe-area inset spacing."
                actions={standard_sheet_actions}
                cancel_label="Cancel"
            />

            <ActionSheet
                open={edge_sheet_open}
                on_close={() => {
                    set_edge_sheet_open(false)
                    showcase_controller.log("ActionSheet", "close", "edge")
                }}
                title="Sheet State Updates"
                actions={edge_sheet_actions}
                cancel_label="Dismiss"
            />
        </div>
    )
}

const LONG_PRESS_ITEMS = [
    { value: "200", content: <span className="px-3 py-1 text-xs font-mono">200ms</span> },
    { value: "300", content: <span className="px-3 py-1 text-xs font-mono">300ms</span> },
    { value: "500", content: <span className="px-3 py-1 text-xs font-mono">500ms</span> }
]

/** Large interactive hit-area stage for ContextMenu right-click, long-press, and tap coexistence. */
function ContextMenuDemo() {
    const [context_selected_key, set_context_selected_key] = useState("pin")
    const [long_press_ms, set_long_press_ms] = useState("300")
    const [context_tap_count, set_context_tap_count] = useState(0)

    const context_sections: MenuSection[] = [
        {
            key: "primary",
            title: "Quick Actions",
            items: [
                { key: "pin", label: "Pin Item", icon: <Pin size={15} />, native_icon: "pin" },
                { key: "copy", label: "Copy Link", icon: <Copy size={15} />, native_icon: "doc.on.doc" },
                {
                    key: "open",
                    label: "Open External",
                    icon: <ExternalLink size={15} />,
                    native_icon: "arrow.up.right.square"
                }
            ]
        },
        {
            key: "destructive",
            items: [
                {
                    key: "delete",
                    label: "Delete",
                    icon: <Trash2 size={15} />,
                    native_icon: "trash",
                    tone: "destructive"
                }
            ]
        }
    ]

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas min_height="tall" align="stretch">
                <ContextMenu
                    sections={context_sections}
                    selected_key={context_selected_key}
                    long_press_ms={Number(long_press_ms)}
                    header={
                        <Text variant="footnote" tone="tertiary" mono>
                            CONTEXT TARGET
                        </Text>
                    }
                    on_click_trigger={() => {
                        const next = context_tap_count + 1
                        set_context_tap_count(next)
                        showcase_controller.log("ContextMenu", "click_trigger", `count=${next}`)
                    }}
                    on_select={(key) => {
                        set_context_selected_key(key)
                        showcase_controller.log("ContextMenu", "select", key)
                    }}
                    className="flex flex-1"
                >
                    <div className="flex min-h-[260px] w-full cursor-pointer select-none flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-ui-border-hover bg-background p-8 text-center transition-colors hover:bg-ui-fill-subtle">
                        <Badge tone="subtle" shape="pill" mono>
                            LONG PRESS: {long_press_ms}ms
                        </Badge>
                        <Text as="div" variant="headline">
                            Tap, Right-Click, or Long-Press Anywhere Here
                        </Text>
                        <Text as="p" variant="caption" tone="secondary" className="max-w-md">
                            Quick taps trigger on_click_trigger without opening the menu; right-click or holding past{" "}
                            {long_press_ms}ms spawns the viewport-clamped ContextMenu at your pointer.
                        </Text>
                        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                            <Badge tone="solid" shape="pill" mono>
                                selected={context_selected_key}
                            </Badge>
                            <Badge tone="subtle" shape="pill" mono>
                                taps={context_tap_count}
                            </Badge>
                        </div>
                    </div>
                </ContextMenu>
            </StageCanvas>

            <StageControls>
                <StageControlRow label="Long-Press Threshold" description="Hold duration required on touch devices">
                    <ChoicePills
                        items={LONG_PRESS_ITEMS}
                        value={long_press_ms}
                        on_change={(next) => {
                            if (next) {
                                set_long_press_ms(next)
                                showcase_controller.log("ContextMenu", "long_press_ms", `${next}ms`)
                            }
                        }}
                    />
                </StageControlRow>
            </StageControls>
        </div>
    )
}

/** Spacious centered Popover stage ensuring anchored menus and cards never clip against viewport edges. */
function PopoverDemo() {
    const [menu_popover_open, set_menu_popover_open] = useState(false)
    const [info_popover_open, set_info_popover_open] = useState(false)
    const [close_popover_outside, set_close_popover_outside] = useState(true)

    const popover_sections: MenuSection[] = [
        {
            key: "actions",
            items: [
                {
                    key: "refresh",
                    label: "Sync Now",
                    on_click: () => {
                        set_menu_popover_open(false)
                        showcase_controller.log("Popover", "menu_select", "refresh")
                    }
                },
                {
                    key: "duplicate",
                    label: "Duplicate",
                    on_click: () => {
                        set_menu_popover_open(false)
                        showcase_controller.log("Popover", "menu_select", "duplicate")
                    }
                },
                {
                    key: "archive",
                    label: "Archive",
                    tone: "destructive",
                    on_click: () => {
                        set_menu_popover_open(false)
                        showcase_controller.log("Popover", "menu_select", "archive")
                    }
                }
            ]
        }
    ]

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas min_height="tall">
                <div className="flex flex-wrap items-center justify-center gap-4">
                    <Popover
                        open={menu_popover_open}
                        on_close={() => {
                            set_menu_popover_open(false)
                            showcase_controller.log("Popover", "close", "menu")
                        }}
                        close_on_outside_click={close_popover_outside}
                        panel_class_name="top-full left-0 mt-2 origin-top-left"
                        trigger={
                            <Button
                                variant="secondary"
                                size="md"
                                onClick={() => {
                                    const next = !menu_popover_open
                                    set_menu_popover_open(next)
                                    showcase_controller.log("Popover", next ? "open" : "close", "menu")
                                }}
                                className="gap-1.5"
                            >
                                <MoreHorizontal size={14} />
                                <span>Menu Popover</span>
                            </Button>
                        }
                    >
                        <Menu className="w-52" sections={popover_sections} />
                    </Popover>

                    <Popover
                        open={info_popover_open}
                        on_close={() => {
                            set_info_popover_open(false)
                            showcase_controller.log("Popover", "close", "card")
                        }}
                        close_on_outside_click={close_popover_outside}
                        panel_class_name="top-full right-0 mt-2 origin-top-right sm:left-0 sm:right-auto sm:origin-top-left"
                        trigger={
                            <Button
                                variant="outline"
                                size="md"
                                onClick={() => {
                                    const next = !info_popover_open
                                    set_info_popover_open(next)
                                    showcase_controller.log("Popover", next ? "open" : "close", "card")
                                }}
                            >
                                Custom Surface Popover
                            </Button>
                        }
                    >
                        <div className="w-64 rounded-2xl border border-ui-border bg-ui-surface-elevated p-4 shadow-ui-elevated backdrop-blur-xl">
                            <Text as="div" variant="callout" weight="semibold">
                                Anchored Surface
                            </Text>
                            <Text as="p" variant="caption" tone="secondary" className="mt-1">
                                Toggle Outside Close below to verify pointerdown dismissal behavior.
                            </Text>
                            <div className="mt-3.5 flex justify-end">
                                <Button
                                    variant="primary"
                                    size="xs"
                                    onClick={() => {
                                        set_info_popover_open(false)
                                        showcase_controller.log("Popover", "dismiss_button", "card")
                                    }}
                                >
                                    Done
                                </Button>
                            </div>
                        </div>
                    </Popover>
                </div>
            </StageCanvas>

            <StageControls>
                <StageControlRow
                    label="Close on Outside Click"
                    description="Dismiss anchored panels when clicking or tapping outside"
                >
                    <Switch checked={close_popover_outside} on_change={set_close_popover_outside} />
                </StageControlRow>
            </StageControls>
        </div>
    )
}

/** Dedicated Modal dialog stage with configurable backdrop dismissal. */
function ModalDemo() {
    const [modal_open, set_modal_open] = useState(false)
    const [modal_close_backdrop, set_modal_close_backdrop] = useState(true)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="flex flex-col items-center gap-4 text-center">
                    <Button
                        variant="primary"
                        size="md"
                        onClick={() => {
                            set_modal_open(true)
                            showcase_controller.log("Modal", "open")
                        }}
                        className="gap-2"
                    >
                        <Layers size={15} />
                        <span>Open Centered Modal</span>
                    </Button>
                    <Text variant="caption" tone="secondary">
                        Backdrop close is currently {modal_close_backdrop ? "enabled" : "disabled"}.
                    </Text>
                </div>
            </StageCanvas>

            <StageControls>
                <StageControlRow
                    label="Backdrop Dismissal"
                    description="Allow tapping the dimmed scrim outside the dialog to close"
                >
                    <Switch checked={modal_close_backdrop} on_change={set_modal_close_backdrop} />
                </StageControlRow>
            </StageControls>

            <Modal
                open={modal_open}
                on_close={() => {
                    set_modal_open(false)
                    showcase_controller.log("Modal", "close")
                }}
                close_on_backdrop={modal_close_backdrop}
                className="w-[88vw] max-w-md p-6"
            >
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <Text as="h3" variant="headline">
                            Centered Modal
                        </Text>
                        <Text as="p" variant="caption" tone="secondary" className="mt-1">
                            Backdrop dismissal is currently {modal_close_backdrop ? "enabled" : "disabled"}.
                        </Text>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        shape="pill"
                        aria-label="Close modal"
                        onClick={() => set_modal_open(false)}
                    >
                        <X size={16} />
                    </Button>
                </div>
                <div className="mt-6 flex justify-end gap-2">
                    <Button
                        variant="primary"
                        size="md"
                        onClick={() => {
                            set_modal_open(false)
                            showcase_controller.log("Modal", "confirm")
                        }}
                    >
                        Close Modal
                    </Button>
                </div>
            </Modal>
        </div>
    )
}

/** Dedicated FullscreenSheet stage verifying nested Alert and ActionSheet z-index stacking. */
function FullscreenSheetDemo() {
    const [fullscreen_open, set_fullscreen_open] = useState(false)
    const [nested_alert_open, set_nested_alert_open] = useState(false)
    const [nested_sheet_open, set_nested_sheet_open] = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="flex max-w-md flex-col items-center gap-4 text-center">
                    <Badge tone="subtle" shape="pill" mono>
                        Z-INDEX STACK: 60 -&gt; 70
                    </Badge>
                    <Text as="p" variant="body" tone="secondary">
                        Opens a full-viewport sheet at z_index=60 containing nested Alert and ActionSheet triggers at
                        z_index=70 to verify Escape order and iOS safe-area insets.
                    </Text>
                    <Button
                        variant="primary"
                        size="md"
                        onClick={() => {
                            set_fullscreen_open(true)
                            showcase_controller.log("FullscreenSheet", "open")
                        }}
                        className="gap-2"
                    >
                        <Maximize2 size={15} />
                        <span>Open FullscreenSheet</span>
                    </Button>
                </div>
            </StageCanvas>

            <FullscreenSheet
                open={fullscreen_open}
                on_close={() => {
                    set_fullscreen_open(false)
                    showcase_controller.log("FullscreenSheet", "close")
                }}
                z_index={60}
                className="flex flex-col"
            >
                <div className="mx-auto flex h-full w-full max-w-2xl flex-col px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-4 sm:px-6">
                    <div className="flex items-center justify-between border-b border-ui-separator pb-4">
                        <div>
                            <Text as="div" variant="overline" tone="tertiary" mono>
                                FULLSCREEN SHEET / Z-60
                            </Text>
                            <Text as="h3" variant="headline" className="mt-0.5">
                                Nested Presentation Stack
                            </Text>
                        </div>
                        <Button
                            variant="secondary"
                            size="icon"
                            shape="pill"
                            aria-label="Close fullscreen sheet"
                            onClick={() => set_fullscreen_open(false)}
                        >
                            <X size={16} />
                        </Button>
                    </div>

                    <div className="flex flex-1 flex-col justify-center gap-5 py-8">
                        <Text as="p" variant="body" tone="secondary">
                            Use these triggers to verify z-index layering, Escape dismissal ordering, and iOS native
                            presentation stacking while a FullscreenSheet is already active.
                        </Text>
                        <div className="flex flex-wrap gap-3">
                            <Button
                                variant="primary"
                                size="md"
                                onClick={() => {
                                    set_nested_alert_open(true)
                                    showcase_controller.log("FullscreenSheet", "open_nested", "Alert (z=70)")
                                }}
                            >
                                Present Nested Alert
                            </Button>
                            <Button
                                variant="secondary"
                                size="md"
                                onClick={() => {
                                    set_nested_sheet_open(true)
                                    showcase_controller.log("FullscreenSheet", "open_nested", "ActionSheet (z=70)")
                                }}
                            >
                                Present Nested ActionSheet
                            </Button>
                        </div>
                    </div>
                </div>
            </FullscreenSheet>

            <Alert
                open={nested_alert_open}
                on_close={() => {
                    set_nested_alert_open(false)
                    showcase_controller.log("NestedAlert", "close")
                }}
                z_index={70}
                title="Nested Alert"
                message="Presented above FullscreenSheet at z_index={70}."
                actions={[
                    {
                        key: "ok",
                        label: "Dismiss",
                        primary: true,
                        on_click: () => showcase_controller.log("NestedAlert", "confirm")
                    }
                ]}
            />

            <ActionSheet
                open={nested_sheet_open}
                on_close={() => {
                    set_nested_sheet_open(false)
                    showcase_controller.log("NestedActionSheet", "close")
                }}
                z_index={70}
                title="Nested ActionSheet"
                actions={[
                    {
                        key: "log",
                        label: "Emit Nested Event",
                        icon: <Sparkles size={16} />,
                        on_click: () => showcase_controller.log("NestedActionSheet", "select", "log")
                    },
                    {
                        key: "close-all",
                        label: "Close Both Sheets",
                        icon: <X size={16} />,
                        tone: "destructive",
                        on_click: () => {
                            set_fullscreen_open(false)
                            showcase_controller.log("NestedActionSheet", "select", "close-all")
                        }
                    }
                ]}
                cancel_label="Cancel"
            />
        </div>
    )
}

type TransitionPreset = "fade" | "scale" | "slide"

const TRANSITION_PRESETS: Record<TransitionPreset, { enter_from: TransitionStyle; enter_to: TransitionStyle }> = {
    fade: {
        enter_from: { opacity: 0 },
        enter_to: { opacity: 1 }
    },
    scale: {
        enter_from: { opacity: 0, transform: "scale(0.86)" },
        enter_to: { opacity: 1, transform: "scale(1)" }
    },
    slide: {
        enter_from: { opacity: 0, transform: "translateY(24px)" },
        enter_to: { opacity: 1, transform: "translateY(0)" }
    }
}

const TRANSITION_PILL_ITEMS = [
    { value: "fade", content: <span className="px-3 py-1 text-xs">Fade</span> },
    { value: "scale", content: <span className="px-3 py-1 text-xs">Scale</span> },
    { value: "slide", content: <span className="px-3 py-1 text-xs">Slide Up</span> }
]

/** Dedicated GPU Transition stage with live enter/exit toggling and preset selection. */
function TransitionDemo() {
    const [transition_visible, set_transition_visible] = useState(true)
    const [transition_preset, set_transition_preset] = useState<TransitionPreset>("scale")

    const active_transition = TRANSITION_PRESETS[transition_preset]

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="flex h-32 items-center justify-center">
                    <Transition
                        show={transition_visible}
                        enter_from={active_transition.enter_from}
                        enter_to={active_transition.enter_to}
                        duration={260}
                        unmount_on_exit={true}
                    >
                        <div className="flex items-center gap-3 rounded-3xl border border-ui-border bg-background px-6 py-4 shadow-ui-elevated">
                            <Sparkles size={17} className="text-ui-label-secondary" />
                            <div>
                                <Text as="div" variant="headline">
                                    Transition Target
                                </Text>
                                <Text as="div" variant="caption" tone="secondary" mono>
                                    preset={transition_preset} · 260ms
                                </Text>
                            </div>
                        </div>
                    </Transition>
                </div>
            </StageCanvas>

            <StageControls>
                <StageControlRow label="Motion Preset">
                    <ChoicePills
                        items={TRANSITION_PILL_ITEMS}
                        value={transition_preset}
                        on_change={(next) => {
                            if (next) set_transition_preset(next as TransitionPreset)
                        }}
                    />
                </StageControlRow>
                <StageControlRow label="Visibility" description="Unmounts DOM node cleanly after exit finishes">
                    <Button
                        variant="primary"
                        size="sm"
                        shape="pill"
                        onClick={() => {
                            const next = !transition_visible
                            set_transition_visible(next)
                            showcase_controller.log("Transition", next ? "enter" : "exit", transition_preset)
                        }}
                    >
                        {transition_visible ? "Hide Target" : "Show Target"}
                    </Button>
                </StageControlRow>
            </StageControls>
        </div>
    )
}

export { ActionSheetDemo, AlertDemo, ContextMenuDemo, FullscreenSheetDemo, ModalDemo, PopoverDemo, TransitionDemo }
