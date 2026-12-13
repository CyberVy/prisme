"use client"

import { useState } from "react"
import { Download, Tag } from "lucide-react"
import { Badge, Breadcrumbs, Button, Chip, Gauge, Preloader, ProgressBar, Skeleton, Switch, Text } from "@/components"
import { showcase_controller } from "@/core/controllers"
import { StageCanvas, StageControlRow, StageControls } from "../ShowcaseLayout"

const TRAIL = [
    { key: "home", label: "Home" },
    { key: "library", label: "Library" },
    { key: "albums", label: "Albums" }
]

function BreadcrumbsDemo() {
    const [depth, set_depth] = useState(TRAIL.length)
    const visible = TRAIL.slice(0, depth)
    const current = visible[visible.length - 1]
    const items = visible.map((item, index) => ({
        ...item,
        on_click: () => {
            set_depth(index + 1)
            showcase_controller.log("Breadcrumbs", "click", item.label)
        }
    }))

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="w-full max-w-md">
                    <Breadcrumbs items={items} />
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {current?.label}
                    </Badge>
                }
            >
                <StageControlRow label="Trail" description="Earlier crumbs navigate. The last item stays text.">
                    <Button variant="secondary" size="sm" onClick={() => set_depth(TRAIL.length)}>
                        Full trail
                    </Button>
                </StageControlRow>
            </StageControls>
        </div>
    )
}

const INITIAL_TAGS = ["Draft", "Review"]

function ChipDemo() {
    const [tags, set_tags] = useState(INITIAL_TAGS)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="flex max-w-md flex-wrap items-center justify-center gap-2">
                    <Chip label="Pinned" icon={<Tag size={13} />} />
                    {tags.map((tag) => (
                        <Chip
                            key={tag}
                            label={tag}
                            on_remove={() => {
                                set_tags((current) => current.filter((item) => item !== tag))
                                showcase_controller.log("Chip", "remove", tag)
                            }}
                        />
                    ))}
                    <Chip
                        label="Locked"
                        disabled
                        on_remove={() => showcase_controller.log("Chip", "remove", "Locked")}
                    />
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {tags.length}
                    </Badge>
                }
            >
                <StageControlRow label="Removed" description="Pinned has no remove button.">
                    <Button variant="secondary" size="sm" onClick={() => set_tags(INITIAL_TAGS)}>
                        Restore
                    </Button>
                </StageControlRow>
            </StageControls>
        </div>
    )
}

function SkeletonDemo() {
    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="mx-auto flex w-full max-w-sm flex-col items-start gap-6">
                    <div className="flex w-full flex-col gap-2">
                        <Text variant="footnote" tone="tertiary" mono>
                            rect
                        </Text>
                        <Skeleton shape="rect" className="h-16 w-full" />
                    </div>
                    <div className="flex w-full flex-col gap-2">
                        <Text variant="footnote" tone="tertiary" mono>
                            pill
                        </Text>
                        <Skeleton shape="pill" className="h-3 w-2/3" />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Text variant="footnote" tone="tertiary" mono>
                            circle
                        </Text>
                        <Skeleton shape="circle" className="size-12" />
                    </div>
                </div>
            </StageCanvas>
        </div>
    )
}

function PreloaderDemo() {
    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="flex items-end gap-10">
                    <div className="flex flex-col items-center gap-3">
                        <Preloader size={20} aria_label="20 pixel preloader" />
                        <Text variant="footnote" tone="tertiary" mono>
                            20
                        </Text>
                    </div>
                    <div className="flex flex-col items-center gap-3">
                        <Preloader aria_label="Default preloader" />
                        <Text variant="footnote" tone="tertiary" mono>
                            default
                        </Text>
                    </div>
                    <div className="flex flex-col items-center gap-3">
                        <Preloader size={40} stroke_width={2} aria_label="40 pixel preloader" />
                        <Text variant="footnote" tone="tertiary" mono>
                            40
                        </Text>
                    </div>
                </div>
            </StageCanvas>
        </div>
    )
}

function ProgressStop({
    value,
    label,
    indeterminate = false
}: {
    value: number
    label: string
    indeterminate?: boolean
}) {
    return (
        <div className="flex flex-col gap-1.5">
            <Text variant="footnote" tone="tertiary" mono>
                {label}
            </Text>
            <ProgressBar value={value} indeterminate={indeterminate} aria_label={label} />
        </div>
    )
}

function ProgressBarDemo() {
    const [value, set_value] = useState(0.5)
    const [indeterminate, set_indeterminate] = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
                    <ProgressBar value={value} indeterminate={indeterminate} aria_label="Preview" />
                    <div className="flex flex-col gap-4">
                        <ProgressStop value={0} label="At 0" />
                        <ProgressStop value={0.5} label="At half" />
                        <ProgressStop value={1} label="At full" />
                        <ProgressStop value={1.5} label="Over max" />
                        <ProgressStop value={0.25} label="Indeterminate" indeterminate />
                        <div className="flex flex-col gap-1.5">
                            <Text variant="footnote" tone="tertiary" mono>
                                hover
                            </Text>
                            <ProgressBar value={0.5} track_class_name="bg-ui-fill-hover" aria_label="Hover track" />
                        </div>
                    </div>
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {indeterminate ? "indeterminate" : String(value)}
                    </Badge>
                }
            >
                <StageControlRow label="Value">
                    <Button variant="secondary" size="sm" onClick={() => set_value(0)}>
                        0
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => set_value(0.5)}>
                        1/2
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => set_value(1)}>
                        1
                    </Button>
                </StageControlRow>
                <StageControlRow label="Indeterminate" description="The sweep ignores value.">
                    <Switch checked={indeterminate} on_change={set_indeterminate} />
                </StageControlRow>
            </StageControls>
        </div>
    )
}

function GaugeStop({ value, label, caption }: { value: number; label: string; caption: string }) {
    return <Gauge value={value} label={caption} aria_label={label} />
}

function GaugeDemo() {
    const [value, set_value] = useState(0.5)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="flex flex-col items-center gap-8">
                    <Gauge value={value} label={String(value)} aria_label="Preview" />
                    <div className="flex flex-wrap items-end justify-center gap-6">
                        <GaugeStop value={0} label="At 0" caption="0" />
                        <GaugeStop value={1} label="At full" caption="1" />
                        <GaugeStop value={1.5} label="Over max" caption="1.5" />
                        <Gauge value={0.75} size={24} label={<Download size={12} />} aria_label="24 pixel gauge" />
                    </div>
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {String(value)}
                    </Badge>
                }
            >
                <StageControlRow label="Value">
                    <Button variant="secondary" size="sm" onClick={() => set_value(0)}>
                        0
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => set_value(0.5)}>
                        1/2
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => set_value(1)}>
                        1
                    </Button>
                </StageControlRow>
            </StageControls>
        </div>
    )
}

export { BreadcrumbsDemo, ChipDemo, GaugeDemo, PreloaderDemo, ProgressBarDemo, SkeletonDemo }
