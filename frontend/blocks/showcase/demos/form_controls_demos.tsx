"use client"

import { useState } from "react"
import { CirclePlus, Plus } from "lucide-react"
import { Badge, Checkbox, Fab, RadioGroup, Range, Segmented, Stepper, Switch, Text } from "@/components"
import { showcase_controller } from "@/core/controllers"
import { StageCanvas, StageControlRow, StageControls, StageSection } from "../ShowcaseLayout"

import type { RadioOption, SegmentedItem } from "@/components"

const DELIVERY_OPTIONS: RadioOption[] = [
    { value: "standard", label: "Standard" },
    { value: "express", label: "Express" },
    { value: "pickup", label: "Pickup", disabled: true }
]

const DENSITY_ITEMS: SegmentedItem[] = [
    { value: "compact", label: "Compact" },
    { value: "regular", label: "Regular" },
    { value: "large", label: "Large", disabled: true }
]

function CheckboxDemo() {
    const [checked, set_checked] = useState(false)
    const [indeterminate, set_indeterminate] = useState(true)
    const [disabled, set_disabled] = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <Checkbox
                    label={<Text variant="body">Include nested items</Text>}
                    checked={checked}
                    indeterminate={indeterminate}
                    disabled={disabled}
                    on_change={(next) => {
                        set_checked(next)
                        set_indeterminate(false)
                        showcase_controller.log("Checkbox", "change", `checked=${next}`)
                    }}
                />
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {indeterminate ? "indeterminate" : String(checked)}
                    </Badge>
                }
            >
                <StageControlRow label="Checked">
                    <Switch
                        checked={checked}
                        on_change={(next) => {
                            set_checked(next)
                            set_indeterminate(false)
                        }}
                    />
                </StageControlRow>
                <StageControlRow label="Indeterminate">
                    <Switch checked={indeterminate} on_change={set_indeterminate} />
                </StageControlRow>
                <StageControlRow label="Disabled">
                    <Switch checked={disabled} on_change={set_disabled} />
                </StageControlRow>
            </StageControls>

            <StageSection title="Uncontrolled" description="default_checked stays inside the checkbox.">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <Checkbox
                        label={<Text variant="body">Remember this device</Text>}
                        default_checked
                        on_change={(next) => showcase_controller.log("Checkbox", "change", `uncontrolled=${next}`)}
                    />
                </div>
            </StageSection>
        </div>
    )
}

function RadioGroupDemo() {
    const [value, set_value] = useState("standard")
    const [disabled, set_disabled] = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <RadioGroup
                    name="delivery"
                    options={DELIVERY_OPTIONS}
                    value={value}
                    disabled={disabled}
                    on_change={(next) => {
                        set_value(next)
                        showcase_controller.log("RadioGroup", "change", next)
                    }}
                />
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {value}
                    </Badge>
                }
            >
                <StageControlRow label="Disabled">
                    <Switch checked={disabled} on_change={set_disabled} />
                </StageControlRow>
            </StageControls>

            <StageSection title="Uncontrolled" description="First option is selected when default_value is omitted.">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <RadioGroup
                        options={DELIVERY_OPTIONS}
                        on_change={(next) => showcase_controller.log("RadioGroup", "change", `uncontrolled=${next}`)}
                    />
                </div>
            </StageSection>
        </div>
    )
}

function SegmentedDemo() {
    const [value, set_value] = useState("regular")
    const [disabled, set_disabled] = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <Segmented
                    options={DENSITY_ITEMS}
                    value={value}
                    disabled={disabled}
                    on_change={(next) => {
                        set_value(next)
                        showcase_controller.log("Segmented", "change", next)
                    }}
                />
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {value}
                    </Badge>
                }
            >
                <StageControlRow label="Disabled">
                    <Switch checked={disabled} on_change={set_disabled} />
                </StageControlRow>
            </StageControls>

            <StageSection title="Uncontrolled" description="Tapping the active segment keeps it selected.">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <Segmented
                        options={DENSITY_ITEMS.filter((item) => item.value !== "large")}
                        default_value="compact"
                        on_change={(next) => showcase_controller.log("Segmented", "change", `uncontrolled=${next}`)}
                    />
                </div>
            </StageSection>

            <StageSection title="Compact track">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <Segmented
                        options={DENSITY_ITEMS.filter((item) => item.value !== "large")}
                        default_value="compact"
                        track_class_name="rounded-xl bg-ui-fill-subtle p-0.5"
                        segment_class_name="rounded-lg px-2 py-0.5 text-xs font-medium"
                    />
                </div>
            </StageSection>

            <StageSection title="Foreground selection">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <Segmented
                        options={DENSITY_ITEMS.filter((item) => item.value !== "large")}
                        default_value="regular"
                        selected_class_name="bg-foreground text-background"
                    />
                </div>
            </StageSection>
        </div>
    )
}

function StepperDemo() {
    const [value, set_value] = useState(1)
    const [disabled, set_disabled] = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <Stepper
                    value={value}
                    min={0}
                    max={8}
                    disabled={disabled}
                    on_change={(next) => {
                        set_value(next)
                        showcase_controller.log("Stepper", "change", String(next))
                    }}
                />
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {value} / 8
                    </Badge>
                }
            >
                <StageControlRow label="Disabled">
                    <Switch checked={disabled} on_change={set_disabled} />
                </StageControlRow>
            </StageControls>

            <StageSection title="Half steps" description="Uncontrolled stepper bounded from 0 to 2.">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <Stepper
                        default_value={0.5}
                        min={0}
                        max={2}
                        step={0.5}
                        on_change={(next) => showcase_controller.log("Stepper", "change", `uncontrolled=${next}`)}
                    />
                </div>
            </StageSection>
        </div>
    )
}

function RangeDemo() {
    const [value, set_value] = useState(40)
    const [disabled, set_disabled] = useState(false)

    return (
        <div className="flex w-full flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="flex w-full max-w-sm flex-col gap-3">
                    <Text variant="caption" tone="secondary" mono>
                        {value}
                    </Text>
                    <Range value={value} min={0} max={100} disabled={disabled} on_change={set_value} />
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {value}
                    </Badge>
                }
            >
                <StageControlRow label="Disabled">
                    <Switch checked={disabled} on_change={set_disabled} />
                </StageControlRow>
            </StageControls>

            <StageSection title="Uncontrolled" description="Starts at 25 and keeps its own value.">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <Range default_value={25} />
                </div>
            </StageSection>
        </div>
    )
}

function FabDemo() {
    const [count, set_count] = useState(0)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="flex items-center gap-4">
                    <Fab
                        aria_label="Create"
                        icon={<Plus size={22} />}
                        on_click={() => {
                            set_count((current) => current + 1)
                            showcase_controller.log("Fab", "click", "icon")
                        }}
                    />
                    <Fab
                        icon={<CirclePlus size={18} />}
                        label="Create"
                        on_click={() => showcase_controller.log("Fab", "click", "labeled")}
                    />
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        clicks {count}
                    </Badge>
                }
            >
                <StageControlRow label="Icon button" description="Each press increments the counter.">
                    <Text variant="caption" tone="secondary" mono>
                        {count}
                    </Text>
                </StageControlRow>
            </StageControls>
        </div>
    )
}

export { CheckboxDemo, FabDemo, RadioGroupDemo, RangeDemo, SegmentedDemo, StepperDemo }
