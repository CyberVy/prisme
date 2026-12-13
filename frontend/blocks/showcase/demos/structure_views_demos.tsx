"use client"

import { useState } from "react"
import { Badge, Button, List, ListRow, Accordion, Switch, Text, Timeline, Treeview } from "@/components"
import { showcase_controller } from "@/core/controllers"
import { StageCanvas, StageControlRow, StageControls, StageSection } from "../ShowcaseLayout"

import type { AccordionItem, TreeNode } from "@/components"

const LIBRARY_ROWS = [
    { key: "morning", title: "Morning", subtitle: "12 tracks" },
    { key: "night", title: "Night", subtitle: "8 tracks" }
]

const SECTIONS: AccordionItem[] = [
    { key: "general", title: "General", content: "Name, language, and appearance." },
    { key: "playback", title: "Playback", content: "Queue and repeat stay here.", disabled: true },
    { key: "storage", title: "Storage", content: "Downloaded albums use local space." }
]

const PLAYBACK = [
    {
        key: "queued",
        time: "09:12",
        title: "Queued",
        subtitle: "Morning",
        content: "Added to the queue."
    },
    {
        key: "started",
        time: "09:14",
        title: "Started",
        subtitle: "Playback",
        content: "First track began."
    },
    {
        key: "finished",
        time: "09:41",
        title: "Finished",
        content: "The album ended."
    }
]

const LIBRARY_TREE: TreeNode[] = [
    {
        key: "library",
        label: "Library",
        children: [
            {
                key: "albums",
                label: "Albums",
                children: [
                    { key: "morning", label: "Morning" },
                    { key: "night", label: "Night" }
                ]
            },
            {
                key: "singles",
                label: "Singles",
                children: [{ key: "demo", label: "Demo" }]
            }
        ]
    }
]

function ListDemo() {
    const [inset, set_inset] = useState(true)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="w-full max-w-sm">
                    <List header="Library" footer="Two albums" inset={inset}>
                        {LIBRARY_ROWS.map((row) => (
                            <ListRow
                                key={row.key}
                                title={row.title}
                                subtitle={row.subtitle}
                                on_click={() => showcase_controller.log("List", "click", row.title)}
                            />
                        ))}
                    </List>
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {inset ? "inset" : "plain"}
                    </Badge>
                }
            >
                <StageControlRow label="Inset" description="One rounded group around the rows.">
                    <Switch checked={inset} on_change={set_inset} />
                </StageControlRow>
            </StageControls>

            <StageSection title="Settings">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <div className="mx-auto w-full max-w-sm">
                        <List
                            header={
                                <Text variant="footnote" weight="medium" className="px-4">
                                    Settings
                                </Text>
                            }
                            surface_class_name="rounded-2xl border border-ui-border bg-ui-fill-subtle"
                        >
                            {LIBRARY_ROWS.map((row) => (
                                <ListRow
                                    key={row.key}
                                    title={row.title}
                                    subtitle={row.subtitle}
                                    on_click={() => showcase_controller.log("List", "click", row.title)}
                                />
                            ))}
                        </List>
                    </div>
                </div>
            </StageSection>

            <StageSection title="Group">
                <div className="rounded-3xl border border-ui-border bg-background p-5">
                    <div className="mx-auto w-full max-w-sm">
                        <List surface_class_name="rounded-2xl border border-ui-separator bg-ui-fill-faint">
                            <ListRow title="Morning" subtitle="12 tracks" />
                        </List>
                    </div>
                </div>
            </StageSection>
        </div>
    )
}

function AccordionDemo() {
    const [multiple, set_multiple] = useState(false)
    const [open_key, set_open_key] = useState("general")
    const [open_keys, set_open_keys] = useState<string[]>(["general"])

    const open_label = multiple ? open_keys.join(",") || "none" : open_key || "none"

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="w-full max-w-sm">
                    <Accordion
                        items={SECTIONS}
                        multiple={multiple}
                        expanded={multiple ? open_keys : open_key}
                        on_change={(next) => {
                            if (multiple) {
                                const keys = Array.isArray(next) ? next : next === "" ? [] : [next]
                                set_open_keys(keys)
                                showcase_controller.log("Accordion", "change", keys.join(",") || "none")
                                return
                            }
                            const key = typeof next === "string" ? next : (next[0] ?? "")
                            set_open_key(key)
                            showcase_controller.log("Accordion", "change", key || "none")
                        }}
                    />
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {open_label}
                    </Badge>
                }
            >
                <StageControlRow label="Multiple" description="Playback stays closed.">
                    <Switch
                        checked={multiple}
                        on_change={(next) => {
                            if (next) set_open_keys(open_key === "" ? [] : [open_key])
                            else set_open_key(open_keys[0] ?? "")
                            set_multiple(next)
                        }}
                    />
                </StageControlRow>
            </StageControls>

            <StageSection title="Uncontrolled" description="Starts on Storage.">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <div className="mx-auto w-full max-w-sm">
                        <Accordion
                            items={SECTIONS}
                            default_expanded="storage"
                            on_change={(next) => {
                                const detail = typeof next === "string" ? next || "none" : next.join(",") || "none"
                                showcase_controller.log("Accordion", "change", `uncontrolled=${detail}`)
                            }}
                        />
                    </div>
                </div>
            </StageSection>
        </div>
    )
}

function TimelineDemo() {
    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="w-full max-w-sm">
                    <Timeline items={PLAYBACK} />
                </div>
            </StageCanvas>
        </div>
    )
}

function TreeviewDemo() {
    const [expanded, set_expanded] = useState<string[]>(["library"])
    const [selected_key, set_selected_key] = useState("")

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="w-full max-w-sm">
                    <Treeview
                        nodes={LIBRARY_TREE}
                        expanded={expanded}
                        selected_key={selected_key}
                        on_change={(next) => {
                            set_expanded(next)
                            showcase_controller.log("Treeview", "change", next.join(",") || "none")
                        }}
                        on_select={(key) => {
                            set_selected_key(key)
                            showcase_controller.log("Treeview", "select", key)
                        }}
                    />
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {selected_key || "none"}
                    </Badge>
                }
            >
                <StageControlRow label="Expanded" description="Albums reveals the leaves.">
                    <Button variant="secondary" size="sm" onClick={() => set_expanded(["library", "albums"])}>
                        Expand albums
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => set_expanded([])}>
                        Collapse
                    </Button>
                </StageControlRow>
            </StageControls>

            <StageSection title="Uncontrolled" description="Expansion stays inside the tree.">
                <div className="rounded-3xl border border-ui-border bg-ui-fill-faint p-5">
                    <div className="mx-auto w-full max-w-sm">
                        <Treeview
                            nodes={LIBRARY_TREE}
                            default_expanded={["library"]}
                            on_change={(next) =>
                                showcase_controller.log(
                                    "Treeview",
                                    "change",
                                    `uncontrolled ${next.join(",") || "none"}`
                                )
                            }
                            on_select={(key) => showcase_controller.log("Treeview", "select", `uncontrolled ${key}`)}
                        />
                    </div>
                </div>
            </StageSection>
        </div>
    )
}

export { AccordionDemo, ListDemo, TimelineDemo, TreeviewDemo }
