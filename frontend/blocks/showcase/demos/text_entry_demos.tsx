"use client"

import { useState } from "react"
import { Badge, Autocomplete, Switch, Text, TextArea, TextField } from "@/components"
import { showcase_controller } from "@/core/controllers"
import { StageCanvas, StageControlRow, StageControls, StageSection } from "../ShowcaseLayout"

import type { AutocompleteItem } from "@/components"

const PEOPLE: AutocompleteItem[] = [
    { value: "Ada Lovelace", label: "Ada Lovelace", keywords: "math" },
    { value: "Alan Turing", label: "Alan Turing", keywords: "crypto" },
    { value: "Grace Hopper", label: "Grace Hopper", keywords: "cobol compiler" },
    { value: "Katherine Johnson", label: "Katherine Johnson", keywords: "nasa" },
    { value: "Edsger Dijkstra", label: "Edsger Dijkstra", keywords: "algorithm" }
]

function TextFieldTypeDemo() {
    const [value, set_value] = useState("secret")
    const [concealed, set_concealed] = useState(true)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="w-full max-w-sm">
                    <TextField
                        type={concealed ? "password" : "text"}
                        value={value}
                        placeholder="Password"
                        show_clear={false}
                        on_change={set_value}
                    />
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {concealed ? "password" : "text"}
                    </Badge>
                }
            >
                <StageControlRow label="Conceal" description="Switches the native input type.">
                    <Switch checked={concealed} on_change={set_concealed} />
                </StageControlRow>
            </StageControls>

            <StageSection title="Disabled">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <TextField default_value="Locked" disabled placeholder="Disabled" />
                </div>
            </StageSection>

            <StageSection title="Plain">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <TextField shape="none" bordered={false} padded={false} placeholder="Plain" />
                </div>
            </StageSection>
        </div>
    )
}

function TextAreaDemo() {
    const [value, set_value] = useState("First line")
    const [disabled, set_disabled] = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="flex w-full max-w-sm flex-col gap-3">
                    <TextArea value={value} disabled={disabled} placeholder="Notes" on_change={set_value} />
                    <Text variant="caption" tone="secondary" mono>
                        {value.split("\n").length} lines
                    </Text>
                </div>
            </StageCanvas>

            <StageControls>
                <StageControlRow label="Disabled">
                    <Switch checked={disabled} on_change={set_disabled} />
                </StageControlRow>
            </StageControls>

            <StageSection title="Uncontrolled" description="Starts with two lines and keeps its own value.">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <TextArea default_value={"Alpha\nBeta"} rows={3} />
                </div>
            </StageSection>

            <StageSection title="Notes">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <TextArea
                        bordered={false}
                        padded={false}
                        resize="none"
                        text_class_name="text-ui-label"
                        className="p-4"
                        default_value="Notes"
                    />
                </div>
            </StageSection>
        </div>
    )
}

function AutocompleteDemo() {
    const [value, set_value] = useState("")
    const [picked, set_picked] = useState("none")

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="w-full max-w-sm">
                    <Autocomplete
                        options={PEOPLE}
                        value={value}
                        placeholder="Search people"
                        on_change={set_value}
                        on_select={(item) => {
                            set_picked(item.value)
                            showcase_controller.log("Autocomplete", "select", item.value)
                        }}
                    />
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {picked}
                    </Badge>
                }
            >
                <StageControlRow label="Query">
                    <Text variant="caption" tone="secondary" mono>
                        {value || "empty"}
                    </Text>
                </StageControlRow>
            </StageControls>

            <StageSection title="Uncontrolled" description="Selecting an item writes its value and closes the menu.">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <Autocomplete
                        options={PEOPLE}
                        placeholder="Uncontrolled"
                        on_select={(item) =>
                            showcase_controller.log("Autocomplete", "select", `uncontrolled=${item.value}`)
                        }
                    />
                </div>
            </StageSection>
        </div>
    )
}

export { AutocompleteDemo, TextAreaDemo, TextFieldTypeDemo }
