"use client"

import { useState } from "react"
import { Badge, Button, Calendar, Picker, Text } from "@/components"
import { showcase_controller } from "@/core/controllers"
import { StageCanvas, StageControlRow, StageControls, StageSection } from "../ShowcaseLayout"

import type { PickerColumn, PickerValue } from "@/components"

const PICKER_COLUMNS: PickerColumn[] = [
    { key: "city", values: ["Oslo", "Lisbon", "Tokyo"] },
    { key: "hour", values: ["09", "12", "15", "18"] },
    { key: "minute", values: ["00", "15", "30", "45"] }
]

const PICKER_INITIAL: PickerValue = { city: "Lisbon", hour: "12", minute: "15" }

const PICKER_PRESETS: { label: string; value: PickerValue }[] = [
    { label: "Oslo 09:00", value: { city: "Oslo", hour: "09", minute: "00" } },
    { label: "Tokyo 18:45", value: { city: "Tokyo", hour: "18", minute: "45" } }
]

const DECEMBER_LIMITS = { min: "2026-11-20", max: "2027-01-10" }

function format_picker_value(value: PickerValue): string {
    return `${value.city} ${value.hour}:${value.minute}`
}

function PickerDemo() {
    const [value, set_value] = useState<PickerValue>(PICKER_INITIAL)

    return (
        <div className="flex w-full flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="mx-auto flex w-full max-w-sm flex-col gap-3">
                    <Text variant="caption" tone="secondary" mono>
                        {format_picker_value(value)}
                    </Text>
                    <Picker
                        columns={PICKER_COLUMNS}
                        value={value}
                        on_change={(next) => {
                            set_value(next)
                            showcase_controller.log("Picker", "change", format_picker_value(next))
                        }}
                    />
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {format_picker_value(value)}
                    </Badge>
                }
            >
                <StageControlRow label="Preset" description="Sets the controlled value from outside the wheel.">
                    {PICKER_PRESETS.map((preset) => (
                        <Button
                            key={preset.label}
                            variant="secondary"
                            size="xs"
                            onClick={() => set_value(preset.value)}
                        >
                            {preset.label}
                        </Button>
                    ))}
                </StageControlRow>
            </StageControls>

            <StageSection title="Uncontrolled" description="Starts at Oslo 09:00 and keeps the wheel locally.">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <Picker
                        columns={PICKER_COLUMNS}
                        default_value={{ city: "Oslo", hour: "09", minute: "00" }}
                        on_change={(next) =>
                            showcase_controller.log("Picker", "change", `uncontrolled=${format_picker_value(next)}`)
                        }
                        className="max-w-sm"
                    />
                </div>
            </StageSection>
        </div>
    )
}

function CalendarDemo() {
    const [value, set_value] = useState("2026-12-12")
    const [limits, set_limits] = useState<{ min: string; max: string } | null>(DECEMBER_LIMITS)

    return (
        <div className="flex w-full flex-col gap-6">
            <StageCanvas>
                <div className="flex flex-col items-center gap-3">
                    <Text variant="caption" tone="secondary" mono>
                        {value}
                    </Text>
                    <Calendar
                        value={value}
                        min={limits?.min}
                        max={limits?.max}
                        on_change={(iso_date) => {
                            set_value(iso_date)
                            showcase_controller.log("Calendar", "change", iso_date)
                        }}
                    />
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {value}
                    </Badge>
                }
            >
                <StageControlRow label="Range" description={limits ? `${limits.min} to ${limits.max}` : "Any day"}>
                    <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => {
                            set_limits(DECEMBER_LIMITS)
                            set_value("2026-12-12")
                        }}
                    >
                        December 2026
                    </Button>
                    <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => {
                            set_limits(null)
                            set_value("2024-02-15")
                        }}
                    >
                        February 2024
                    </Button>
                </StageControlRow>
            </StageControls>

            <StageSection title="Uncontrolled" description="Starts on 8 March 2026.">
                <div className="flex justify-center rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <Calendar
                        default_value="2026-03-08"
                        on_change={(iso_date) =>
                            showcase_controller.log("Calendar", "change", `uncontrolled=${iso_date}`)
                        }
                    />
                </div>
            </StageSection>
        </div>
    )
}

export { CalendarDemo, PickerDemo }
