"use client"

import { useState } from "react"
import { ChevronRight, ImageOff, Inbox, Play, Plus, Sparkles } from "lucide-react"
import {
    AnimatedGlowText,
    Badge,
    Button,
    button_effects,
    Card,
    CardSkeleton,
    ChoicePills,
    ContextMenu,
    EmptyState,
    Image,
    ListRow,
    ListRowSkeleton,
    SectionHeader,
    Switch,
    Text,
    TextField
} from "@/components"
import { showcase_controller } from "@/core/controllers"
import { StageCanvas, StageControlRow, StageControls, StageSection } from "../ShowcaseLayout"

import type { ChoicePillItem, EmptyStateSize, MenuSection, TextTone, TextVariant } from "@/components"

const TEXT_VARIANTS: TextVariant[] = ["title", "headline", "body", "callout", "caption", "footnote", "overline"]

const TEXT_TONE_PILLS: ChoicePillItem[] = [
    { value: "primary", label: <span className="px-2.5 py-1 text-xs">Primary</span> },
    { value: "secondary", label: <span className="px-2.5 py-1 text-xs">Secondary</span> },
    { value: "tertiary", label: <span className="px-2.5 py-1 text-xs">Tertiary</span> },
    { value: "destructive", label: <span className="px-2.5 py-1 text-xs">Destructive</span> }
]

/** Dedicated Text typographic scale inspector with live tone and monospace toggles. */
function TextDemo() {
    const [tone, set_tone] = useState<TextTone>("primary")
    const [mono, set_mono] = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="flex flex-col divide-y divide-ui-separator rounded-2xl border border-ui-border bg-background px-5">
                    {TEXT_VARIANTS.map((variant) => (
                        <div
                            key={variant}
                            className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                        >
                            <Text variant="footnote" tone="tertiary" mono className="w-24 shrink-0">
                                {variant}
                            </Text>
                            <Text variant={variant} tone={tone} mono={mono} className="min-w-0 flex-1">
                                Prisme monochrome typography scale
                            </Text>
                        </div>
                    ))}
                </div>
            </StageCanvas>

            <StageControls>
                <StageControlRow label="Tone">
                    <ChoicePills
                        options={TEXT_TONE_PILLS}
                        value={tone}
                        on_change={(next) => {
                            if (next) set_tone(next as TextTone)
                        }}
                    />
                </StageControlRow>
                <StageControlRow label="Monospace" description="Switch font stack to system monospace">
                    <Switch checked={mono} on_change={set_mono} />
                </StageControlRow>
            </StageControls>
        </div>
    )
}

const BADGE_TONE_PILLS: ChoicePillItem[] = [
    { value: "solid", label: <span className="px-3 py-1 text-xs">Solid</span> },
    { value: "subtle", label: <span className="px-3 py-1 text-xs">Subtle</span> },
    { value: "overlay", label: <span className="px-3 py-1 text-xs">Overlay</span> }
]

const BADGE_SHAPE_PILLS: ChoicePillItem[] = [
    { value: "pill", label: <span className="px-3 py-1 text-xs">Pill</span> },
    { value: "rounded", label: <span className="px-3 py-1 text-xs">Rounded</span> }
]

/** Dedicated Badge stage with interactive tone/shape/mono controls and full set preview. */
function BadgeDemo() {
    const [tone, set_tone] = useState<"solid" | "subtle" | "overlay">("solid")
    const [shape, set_shape] = useState<"pill" | "rounded">("pill")
    const [mono, set_mono] = useState(true)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="flex flex-col items-center gap-6">
                    <Badge tone={tone} shape={shape} mono={mono}>
                        NATIVE BRIDGE READY
                    </Badge>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <Badge tone="solid" shape="pill">
                            Solid Pill
                        </Badge>
                        <Badge tone="subtle" shape="pill">
                            Subtle Pill
                        </Badge>
                        <Badge tone="overlay" shape="rounded">
                            Overlay Rounded
                        </Badge>
                        <Badge tone="subtle" shape="rounded" mono>
                            MONO-01
                        </Badge>
                    </div>
                </div>
            </StageCanvas>

            <StageControls>
                <StageControlRow label="Tone">
                    <ChoicePills
                        options={BADGE_TONE_PILLS}
                        value={tone}
                        on_change={(next) => {
                            if (next) set_tone(next as "solid" | "subtle" | "overlay")
                        }}
                    />
                </StageControlRow>
                <StageControlRow label="Shape">
                    <ChoicePills
                        options={BADGE_SHAPE_PILLS}
                        value={shape}
                        on_change={(next) => {
                            if (next) set_shape(next as "pill" | "rounded")
                        }}
                    />
                </StageControlRow>
                <StageControlRow label="Monospace">
                    <Switch checked={mono} on_change={set_mono} />
                </StageControlRow>
            </StageControls>
        </div>
    )
}

/** Dedicated AnimatedGlowText stage with editable preview phrase and scale comparison. */
function AnimatedGlowTextDemo() {
    const [phrase, set_phrase] = useState("Synchronizing Native Surface...")

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="flex flex-col items-center gap-6 text-center">
                    <AnimatedGlowText text={phrase || "Prisme"} className="text-2xl font-semibold sm:text-3xl" />
                    <AnimatedGlowText text={phrase || "Prisme"} className="text-sm font-medium" />
                </div>
            </StageCanvas>

            <StageControls>
                <StageControlRow label="Preview Text" description="Update live text rendered by AnimatedGlowText">
                    <div className="w-full sm:w-72">
                        <TextField value={phrase} on_change={set_phrase} placeholder="Enter preview phrase..." />
                    </div>
                </StageControlRow>
            </StageControls>
        </div>
    )
}

/** Dedicated SectionHeader stage showcasing title, live count badge, and optional trailing action. */
function SectionHeaderDemo() {
    const [count, set_count] = useState(12)
    const [show_action, set_show_action] = useState(true)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="flex flex-col gap-4 rounded-2xl border border-ui-border bg-background p-6">
                    <SectionHeader
                        title="Recently Played"
                        count={count}
                        action_label={show_action ? "See All" : undefined}
                        on_action={
                            show_action
                                ? () => {
                                      set_count((prev) => prev + 1)
                                      showcase_controller.log("SectionHeader", "action", `count=${count + 1}`)
                                  }
                                : undefined
                        }
                    />
                    <div className="grid grid-cols-3 gap-3">
                        <div className="h-16 rounded-2xl border border-ui-separator bg-ui-fill-faint" />
                        <div className="h-16 rounded-2xl border border-ui-separator bg-ui-fill-faint" />
                        <div className="h-16 rounded-2xl border border-ui-separator bg-ui-fill-faint" />
                    </div>
                </div>
            </StageCanvas>

            <StageControls>
                <StageControlRow label="Trailing Action" description="Toggle right-aligned action trigger">
                    <Switch checked={show_action} on_change={set_show_action} />
                </StageControlRow>
                <StageControlRow label="Count Badge" description="Increment or reset the displayed section total">
                    <Button
                        variant="secondary"
                        size="xs"
                        shape="pill"
                        motion="rubber"
                        click_effect={button_effects.bounce(1, 1.15)}
                        onClick={() => set_count((c) => c + 1)}
                    >
                        +1 ({count})
                    </Button>
                    <Button variant="outline" size="xs" shape="pill" motion="rubber" onClick={() => set_count(0)}>
                        Zero
                    </Button>
                </StageControlRow>
            </StageControls>
        </div>
    )
}

/** Dedicated Image stage testing SVG fallback generation and broken URL recovery across ratios. */
function ImageDemo() {
    const [show_broken_image, set_show_broken_image] = useState(false)
    const [fallback_title, set_fallback_title] = useState("Prisme Cover")

    const image_src = show_broken_image ? "https://invalid.prisme.local/missing.png" : undefined

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="grid gap-6 sm:grid-cols-3">
                    <div className="flex flex-col gap-2">
                        <div className="aspect-video overflow-hidden rounded-2xl border border-ui-border bg-background">
                            <Image
                                src={image_src}
                                fallback_title={`${fallback_title} 16:9`}
                                alt="Video ratio sample"
                                className="h-full w-full object-cover"
                            />
                        </div>
                        <Text variant="footnote" tone="tertiary" mono>
                            16:9 Video
                        </Text>
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="aspect-square overflow-hidden rounded-2xl border border-ui-border bg-background">
                            <Image
                                src={image_src}
                                fallback_title={`${fallback_title} 1:1`}
                                alt="Square ratio sample"
                                className="h-full w-full object-cover"
                            />
                        </div>
                        <Text variant="footnote" tone="tertiary" mono>
                            1:1 Square
                        </Text>
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="aspect-[3/4] overflow-hidden rounded-2xl border border-ui-border bg-background">
                            <Image
                                src={image_src}
                                fallback_title={`${fallback_title} 3:4`}
                                alt="Poster ratio sample"
                                className="h-full w-full object-cover"
                            />
                        </div>
                        <Text variant="footnote" tone="tertiary" mono>
                            3:4 Poster
                        </Text>
                    </div>
                </div>
            </StageCanvas>

            <StageControls>
                <StageControlRow
                    label="Broken URL Recovery"
                    description="Pass an invalid remote URL to trigger onError fallback cover rendering"
                >
                    <Button
                        variant={show_broken_image ? "primary" : "outline"}
                        size="xs"
                        shape="pill"
                        motion="glass"
                        onClick={() => {
                            const next = !show_broken_image
                            set_show_broken_image(next)
                            showcase_controller.log("Image", "toggle_broken_src", String(next))
                        }}
                        className="gap-1.5"
                    >
                        <ImageOff size={12} />
                        <span>{show_broken_image ? "Broken URL Active" : "Simulate Broken URL"}</span>
                    </Button>
                </StageControlRow>
                <StageControlRow label="Fallback Title" description="Generates deterministic SVG typography cover">
                    <div className="w-full sm:w-64">
                        <TextField value={fallback_title} on_change={set_fallback_title} placeholder="Cover title..." />
                    </div>
                </StageControlRow>
            </StageControls>
        </div>
    )
}

const CARD_CONTEXT_SECTIONS: MenuSection[] = [
    {
        items: [
            { key: "inspect", label: "Inspect Card" },
            { key: "pin", label: "Pin Sample" }
        ]
    }
]

/** Dedicated Card & CardSkeleton stage showcasing poster, square, dashed, skeleton, and ContextMenu composition. */
function CardDemo() {
    const [show_skeletons, set_show_skeletons] = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                {show_skeletons ? (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                        <CardSkeleton aspect="poster" />
                        <CardSkeleton aspect="square" />
                        <CardSkeleton aspect="video" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                        <ContextMenu
                            sections={CARD_CONTEXT_SECTIONS}
                            on_select={(key) => showcase_controller.log("CardContextMenu", "select", key)}
                        >
                            <Card
                                aspect="poster"
                                media={
                                    <Image
                                        fallback_title="Poster"
                                        alt="Poster card"
                                        className="h-full w-full object-cover"
                                    />
                                }
                                hover_icon={<Play size={18} />}
                                top_left={
                                    <Badge tone="overlay" shape="pill" mono>
                                        3:4
                                    </Badge>
                                }
                                title="Poster Card"
                                subtitle="Right-click or long-press"
                                meta="ContextMenu"
                                on_click={() => showcase_controller.log("Card", "click", "poster")}
                            />
                        </ContextMenu>

                        <Card
                            aspect="square"
                            media={
                                <Image
                                    fallback_title="Square"
                                    alt="Square card"
                                    className="h-full w-full object-cover"
                                />
                            }
                            bottom_right={
                                <Badge tone="overlay" shape="rounded" mono>
                                    1:1
                                </Badge>
                            }
                            title="Square Card"
                            subtitle="Auto SVG fallback"
                            meta="Media"
                            meta_trailing="HD"
                            on_click={() => showcase_controller.log("Card", "click", "square")}
                        />

                        <Card
                            aspect="square"
                            variant="dashed"
                            media={
                                <div className="flex h-full w-full items-center justify-center text-ui-label-tertiary">
                                    <Plus size={26} />
                                </div>
                            }
                            title="Dashed Action Slot"
                            subtitle="Empty or create action"
                            meta="variant=dashed"
                            on_click={() => showcase_controller.log("Card", "click", "dashed")}
                        />
                    </div>
                )}
            </StageCanvas>

            <StageControls>
                <StageControlRow
                    label="Loading Skeletons"
                    description="Swap cards with zero-CLS CardSkeleton placeholders"
                >
                    <Switch checked={show_skeletons} on_change={set_show_skeletons} />
                </StageControlRow>
            </StageControls>
        </div>
    )
}

/** Dedicated ListRow & ListRowSkeleton stage with size, variant, and skeleton preview controls. */
function ListRowDemo() {
    const [show_skeletons, set_show_skeletons] = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="mx-auto flex w-full max-w-xl flex-col gap-3 rounded-3xl border border-ui-border bg-background p-4">
                    {show_skeletons ? (
                        <>
                            <ListRowSkeleton size="sm" has_media={true} />
                            <ListRowSkeleton size="md" has_media={true} />
                            <ListRowSkeleton size="sm" has_media={false} />
                        </>
                    ) : (
                        <>
                            <ListRow
                                size="sm"
                                variant="plain"
                                leading={
                                    <Text variant="caption" tone="tertiary" mono className="w-5 text-center">
                                        01
                                    </Text>
                                }
                                media={
                                    <Image
                                        fallback_title="Alpha"
                                        alt="Alpha row"
                                        className="h-full w-full object-cover"
                                    />
                                }
                                media_aspect="square"
                                title="Compact Media Row (sm · plain)"
                                subtitle="Zero-CLS paired with ListRowSkeleton"
                                trailing={<ChevronRight size={15} className="text-ui-label-tertiary" />}
                                on_click={() => showcase_controller.log("ListRow", "click", "sm-plain")}
                            />
                            <ListRow
                                size="md"
                                variant="filled"
                                media={
                                    <Image
                                        fallback_title="Beta"
                                        alt="Beta row"
                                        className="h-full w-full object-cover"
                                    />
                                }
                                media_aspect="video"
                                title="Elevated Media Row (md · filled)"
                                subtitle="Independent trailing action button"
                                trailing={
                                    <Button
                                        variant="secondary"
                                        size="xs"
                                        shape="pill"
                                        onClick={() =>
                                            showcase_controller.log("ListRow", "trailing_button", "md-filled")
                                        }
                                    >
                                        Inspect
                                    </Button>
                                }
                                on_click={() => showcase_controller.log("ListRow", "click", "md-filled")}
                            />
                            <ListRow
                                size="sm"
                                variant="plain"
                                title="Text-Only ListRow"
                                subtitle="Clean settings and catalog navigation entry"
                                trailing={
                                    <Badge tone="subtle" shape="pill" mono>
                                        DEFAULT
                                    </Badge>
                                }
                                on_click={() => showcase_controller.log("ListRow", "click", "text-only")}
                            />
                        </>
                    )}
                </div>
            </StageCanvas>

            <StageControls>
                <StageControlRow label="Skeleton State" description="Verify exact row heights against ListRowSkeleton">
                    <Switch checked={show_skeletons} on_change={set_show_skeletons} />
                </StageControlRow>
            </StageControls>

            <StageSection title="Paired Skeleton Reference">
                <div className="mx-auto flex w-full max-w-xl flex-col gap-2 rounded-3xl border border-ui-border bg-background p-4">
                    <ListRowSkeleton size="sm" has_media={true} />
                    <ListRowSkeleton size="md" has_media={true} />
                </div>
            </StageSection>
        </div>
    )
}

const EMPTY_SIZE_PILLS: ChoicePillItem[] = [
    { value: "page", label: <span className="px-3 py-1 text-xs">Page</span> },
    { value: "inline", label: <span className="px-3 py-1 text-xs">Inline</span> }
]

/** Full-height EmptyState stage modeled after UIContentUnavailableView. */
function EmptyStateDemo() {
    const [empty_glow, set_empty_glow] = useState(false)
    const [empty_size, set_empty_size] = useState<EmptyStateSize>("page")

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas min_height="tall" align="stretch">
                <div className="flex min-h-[340px] flex-1 items-center justify-center rounded-2xl border border-ui-border bg-background">
                    <EmptyState
                        size={empty_size}
                        icon={<Inbox size={30} />}
                        title="No Native Overrides Active"
                        description="Connect an iOS host capability or trigger an action below to populate sample content."
                        glow={empty_glow}
                        action={
                            <Button
                                variant="secondary"
                                size="sm"
                                shape="pill"
                                motion="glass"
                                click_effect={button_effects.bounce(1, 1.15)}
                                onClick={() => showcase_controller.log("EmptyState", "action")}
                                className="gap-1.5"
                            >
                                <Sparkles size={13} />
                                <span>Emit Test Event</span>
                            </Button>
                        }
                    />
                </div>
            </StageCanvas>

            <StageControls>
                <StageControlRow label="Size">
                    <ChoicePills
                        options={EMPTY_SIZE_PILLS}
                        value={empty_size}
                        on_change={(next) => {
                            if (next) set_empty_size(next as EmptyStateSize)
                        }}
                    />
                </StageControlRow>
                <StageControlRow
                    label="Animated Glow Title"
                    description="Uses AnimatedGlowText for active loading states"
                >
                    <Switch checked={empty_glow} on_change={set_empty_glow} />
                </StageControlRow>
            </StageControls>
        </div>
    )
}

export {
    AnimatedGlowTextDemo,
    BadgeDemo,
    CardDemo,
    EmptyStateDemo,
    ImageDemo,
    ListRowDemo,
    SectionHeaderDemo,
    TextDemo
}
