"use client"

import { useState } from "react"
import { Bell, X } from "lucide-react"
import {
    Badge,
    Button,
    FullscreenSheet,
    Notification,
    Panel,
    Segmented,
    Sheet,
    Switch,
    Text,
    Toast,
    Tooltip
} from "@/components"
import { showcase_controller } from "@/core/controllers"
import { StageCanvas, StageControlRow, StageControls, StageSection } from "../ShowcaseLayout"

import type { PanelSide, SegmentedItem, ToastPosition } from "@/components"

const TOAST_POSITIONS: SegmentedItem[] = [
    { value: "top", label: "Top" },
    { value: "bottom", label: "Bottom" }
]

const PANEL_SIDES: SegmentedItem[] = [
    { value: "left", label: "Left" },
    { value: "right", label: "Right" }
]

const SHEET_ROWS = Array.from({ length: 24 }, (_, index) => `Track ${index + 1}`)

function ToastDemo() {
    const [open, set_open] = useState(false)
    const [position, set_position] = useState<ToastPosition>("bottom")
    const [auto_dismiss, set_auto_dismiss] = useState(true)
    const [session, set_session] = useState(0)

    const close_toast = () => {
        set_open(false)
        showcase_controller.log("Toast", "close", position)
    }

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <Button
                    variant="primary"
                    size="md"
                    onClick={() => {
                        set_session((value) => value + 1)
                        set_open(true)
                        showcase_controller.log("Toast", "open", position)
                    }}
                >
                    Show toast
                </Button>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {open ? (auto_dismiss ? "3000 ms" : "pinned") : "closed"}
                    </Badge>
                }
            >
                <StageControlRow label="Position">
                    <Segmented
                        options={TOAST_POSITIONS}
                        value={position}
                        on_change={(next) => set_position(next as ToastPosition)}
                    />
                </StageControlRow>
                <StageControlRow label="Auto dismiss">
                    <Switch checked={auto_dismiss} on_change={set_auto_dismiss} />
                </StageControlRow>
            </StageControls>

            <Toast
                key={`${session}-${position}`}
                open={open}
                position={position}
                duration_ms={auto_dismiss ? undefined : null}
                close_label="Dismiss toast"
                message={auto_dismiss ? "Link copied" : "Saved to library"}
                action={{
                    label: "Undo",
                    on_click: () => showcase_controller.log("Toast", "action", "undo")
                }}
                on_close={close_toast}
            />
        </div>
    )
}

function TooltipDemo() {
    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="flex flex-wrap items-center justify-center gap-3">
                    <Tooltip content="Visible while hovered or focused">
                        <Button variant="secondary" size="md">
                            Library
                        </Button>
                    </Tooltip>
                    <Tooltip content="Anchored below the trigger" placement="bottom">
                        <Button variant="outline" size="md">
                            Albums
                        </Button>
                    </Tooltip>
                </div>
            </StageCanvas>
        </div>
    )
}

function NotificationDemo() {
    const [open, set_open] = useState(false)

    const close_notification = () => {
        set_open(false)
        showcase_controller.log("Notification", "close")
    }

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <Button
                    variant="primary"
                    size="md"
                    onClick={() => {
                        set_open(true)
                        showcase_controller.log("Notification", "open")
                    }}
                >
                    Show notification
                </Button>
            </StageCanvas>

            <Notification
                open={open}
                on_close={close_notification}
                close_label="Dismiss notification"
                title="Sync finished"
                message="Library changes are on this device."
                icon={<Bell size={18} />}
                action={{
                    label: "View",
                    on_click: () => {
                        showcase_controller.log("Notification", "action", "view")
                        close_notification()
                    }
                }}
            />
        </div>
    )
}

function PanelDemo() {
    const [open, set_open] = useState(false)
    const [side, set_side] = useState<PanelSide>("left")
    const [z_index, set_z_index] = useState(50)
    const [sheet_open, set_sheet_open] = useState(false)

    const close_panel = () => {
        set_open(false)
        showcase_controller.log("Panel", "close", side)
    }

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="flex flex-wrap items-center justify-center gap-3">
                    <Button
                        variant="primary"
                        size="md"
                        onClick={() => {
                            set_sheet_open(false)
                            set_z_index(50)
                            set_open(true)
                            showcase_controller.log("Panel", "open", side)
                        }}
                    >
                        Show panel
                    </Button>
                    <Button
                        variant="secondary"
                        size="md"
                        onClick={() => {
                            set_side("right")
                            set_z_index(70)
                            set_sheet_open(true)
                            set_open(true)
                            showcase_controller.log("Panel", "open", "above-sheet")
                        }}
                    >
                        Open above sheet
                    </Button>
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {side}
                    </Badge>
                }
            >
                <StageControlRow label="Side">
                    <Segmented options={PANEL_SIDES} value={side} on_change={(next) => set_side(next as PanelSide)} />
                </StageControlRow>
            </StageControls>

            <Panel
                key={side}
                open={open}
                side={side}
                z_index={z_index}
                close_label="Close panel"
                on_close={close_panel}
            >
                <Text as="div" variant="headline">
                    Library
                </Text>
                <Text as="p" variant="caption" tone="secondary" className="mt-1">
                    {side === "left" ? "Slides in from the left." : "Slides in from the right."}
                </Text>
            </Panel>

            <FullscreenSheet
                open={sheet_open}
                z_index={60}
                on_close={() => {
                    set_sheet_open(false)
                    showcase_controller.log("Panel", "close", "underlying-sheet")
                }}
            >
                <div className="flex items-start justify-between gap-4 p-4 pt-[calc(1rem+env(safe-area-inset-top))]">
                    <Text as="div" variant="headline">
                        Sheet underneath
                    </Text>
                    <Button
                        variant="secondary"
                        size="icon"
                        shape="pill"
                        aria-label="Close underlying sheet"
                        onClick={() => set_sheet_open(false)}
                    >
                        <X size={16} />
                    </Button>
                </div>
            </FullscreenSheet>
        </div>
    )
}

function SheetDemo() {
    const [open, set_open] = useState(false)
    const [tall, set_tall] = useState(false)
    const rows = SHEET_ROWS.slice(0, tall ? SHEET_ROWS.length : 4)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <Button
                    variant="primary"
                    size="md"
                    onClick={() => {
                        set_open(true)
                        showcase_controller.log("Sheet", "open")
                    }}
                >
                    Show sheet
                </Button>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {tall ? "tall" : "short"}
                    </Badge>
                }
            >
                <StageControlRow label="Tall content">
                    <Switch checked={tall} on_change={set_tall} />
                </StageControlRow>
            </StageControls>

            <Sheet
                open={open}
                title="Queue"
                close_label="Close sheet"
                on_close={() => {
                    set_open(false)
                    showcase_controller.log("Sheet", "close")
                }}
            >
                <div className="flex flex-col">
                    {rows.map((row) => (
                        <div key={row} className="border-b border-ui-separator py-3 text-sm text-ui-label">
                            {row}
                        </div>
                    ))}
                </div>
            </Sheet>
        </div>
    )
}

export { NotificationDemo, PanelDemo, SheetDemo, ToastDemo, TooltipDemo }
