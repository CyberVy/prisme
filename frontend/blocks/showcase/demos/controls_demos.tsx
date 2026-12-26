"use client"

import { useState } from "react"
import {
    ArrowRight,
    Check,
    ChevronDown,
    ChevronRight,
    Compass,
    Filter,
    Flame,
    Layers,
    RefreshCw,
    Search,
    SlidersHorizontal,
    Sparkles,
    Trash2,
    Vibrate,
    X
} from "lucide-react"
import {
    Badge,
    Button,
    ChoicePills,
    HapticContainer,
    Menu,
    Select,
    Switch,
    Text,
    TextField,
    button_effects
} from "@/components"
import { showcase_controller } from "@/core/controllers"
import { StageCanvas, StageControlRow, StageControls, StageSection } from "../ShowcaseLayout"

import type {
    ButtonEffect,
    ButtonMotion,
    ButtonShape,
    ButtonSize,
    ButtonVariant,
    ChoicePillItem,
    MenuSection,
    SelectOption
} from "@/components"

const BUTTON_VARIANTS: ButtonVariant[] = ["primary", "secondary", "outline", "ghost", "destructive"]
const BUTTON_SIZES: ButtonSize[] = ["xs", "sm", "md", "icon"]
const BUTTON_SHAPES: ButtonShape[] = ["rounded", "pill"]
const BUTTON_MOTIONS: ButtonMotion[] = ["press", "rubber", "glass", "none"]
type ButtonEffectPreset = "none" | "spin" | "bounce" | "nudge" | "shake"
const BUTTON_EFFECT_PRESETS: ButtonEffectPreset[] = ["none", "spin", "bounce", "nudge", "shake"]

const BUTTON_VARIANT_PILLS: ChoicePillItem[] = BUTTON_VARIANTS.map((variant) => ({
    value: variant,
    label: <span className="px-2.5 py-1 text-xs capitalize">{variant}</span>
}))

const BUTTON_SIZE_PILLS: ChoicePillItem[] = BUTTON_SIZES.map((size) => ({
    value: size,
    label: <span className="px-2.5 py-1 text-xs font-mono">{size}</span>
}))

const BUTTON_SHAPE_PILLS: ChoicePillItem[] = BUTTON_SHAPES.map((shape) => ({
    value: shape,
    label: <span className="px-2.5 py-1 text-xs capitalize">{shape}</span>
}))

const BUTTON_MOTION_PILLS: ChoicePillItem[] = BUTTON_MOTIONS.map((motion) => ({
    value: motion,
    label: <span className="px-2.5 py-1 text-xs capitalize">{motion}</span>
}))

const BUTTON_EFFECT_PILLS: ChoicePillItem[] = BUTTON_EFFECT_PRESETS.map((effect) => ({
    value: effect,
    label: <span className="px-2.5 py-1 text-xs capitalize">{effect}</span>
}))

function resolve_button_effect(preset: ButtonEffectPreset): ButtonEffect | undefined {
    switch (preset) {
        case "spin":
            return button_effects.spin(360)
        case "bounce":
            return button_effects.bounce(1, 1.16)
        case "nudge":
            return button_effects.nudge(4, 0)
        case "shake":
            return button_effects.shake(5)
        case "none":
            return undefined
    }
}

/** Interactive Button playground with live variant/size/shape/motion/effect controls and full matrix below. */
function ButtonDemo() {
    const [variant, set_variant] = useState<ButtonVariant>("primary")
    const [size, set_size] = useState<ButtonSize>("md")
    const [shape, set_shape] = useState<ButtonShape>("rounded")
    const [motion, set_motion] = useState<ButtonMotion>("press")
    const [effect_preset, set_effect_preset] = useState<ButtonEffectPreset>("none")
    const [disabled, set_disabled] = useState(false)
    const [with_icon, set_with_icon] = useState(true)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <Button
                    variant={variant}
                    size={size}
                    shape={shape}
                    motion={motion}
                    click_effect={resolve_button_effect(effect_preset)}
                    disabled={disabled}
                    aria-label={size === "icon" ? "Sparkles action" : undefined}
                    className={size === "icon" ? undefined : "gap-2"}
                    onClick={() =>
                        showcase_controller.log(
                            "Button",
                            "click",
                            `variant=${variant} size=${size} shape=${shape} motion=${motion} effect=${effect_preset}`
                        )
                    }
                >
                    {(with_icon || size === "icon") && <Sparkles size={size === "xs" ? 12 : 15} />}
                    {size !== "icon" && <span>{variant} button</span>}
                </Button>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {variant} / {size} / {shape} / {motion}
                    </Badge>
                }
            >
                <StageControlRow label="Variant">
                    <ChoicePills
                        options={BUTTON_VARIANT_PILLS}
                        value={variant}
                        on_change={(next) => {
                            if (next) set_variant(next as ButtonVariant)
                        }}
                    />
                </StageControlRow>
                <StageControlRow label="Size">
                    <ChoicePills
                        options={BUTTON_SIZE_PILLS}
                        value={size}
                        on_change={(next) => {
                            if (next) set_size(next as ButtonSize)
                        }}
                    />
                </StageControlRow>
                <StageControlRow label="Shape">
                    <ChoicePills
                        options={BUTTON_SHAPE_PILLS}
                        value={shape}
                        on_change={(next) => {
                            if (next) set_shape(next as ButtonShape)
                        }}
                    />
                </StageControlRow>
                <StageControlRow label="Motion" description="Spring physics profile for press, hover, and drag">
                    <ChoicePills
                        options={BUTTON_MOTION_PILLS}
                        value={motion}
                        on_change={(next) => {
                            if (next) set_motion(next as ButtonMotion)
                        }}
                    />
                </StageControlRow>
                <StageControlRow label="Click Effect" description="Discrete content impulse triggered on click">
                    <ChoicePills
                        options={BUTTON_EFFECT_PILLS}
                        value={effect_preset}
                        on_change={(next) => {
                            if (next) set_effect_preset(next as ButtonEffectPreset)
                        }}
                    />
                </StageControlRow>
                <StageControlRow label="Leading Icon" description="Show icon alongside button label">
                    <Switch checked={with_icon} on_change={set_with_icon} />
                </StageControlRow>
                <StageControlRow label="Disabled State" description="Applies to both stage and variant matrix">
                    <Switch checked={disabled} on_change={set_disabled} />
                </StageControlRow>
            </StageControls>

            <StageSection
                title="Motion & Click Effects"
                description="Press, drag, and tap each preset to compare spring profiles and content effects."
            >
                <div className="flex flex-col gap-5 rounded-3xl border border-ui-border bg-ui-fill-faint p-5 sm:p-6">
                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            variant="secondary"
                            size="md"
                            shape="pill"
                            motion="press"
                            disabled={disabled}
                            onClick={() => showcase_controller.log("Button", "click", "motion=press")}
                        >
                            Press
                        </Button>
                        <Button
                            variant="primary"
                            size="md"
                            shape="pill"
                            motion="rubber"
                            disabled={disabled}
                            onClick={() => showcase_controller.log("Button", "click", "motion=rubber")}
                        >
                            Rubber
                        </Button>
                        <Button
                            variant="secondary"
                            size="md"
                            shape="pill"
                            motion="glass"
                            disabled={disabled}
                            onClick={() => showcase_controller.log("Button", "click", "motion=glass")}
                        >
                            Glass
                        </Button>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 border-t border-ui-separator pt-5">
                        <Button
                            variant="outline"
                            size="sm"
                            shape="pill"
                            motion="glass"
                            click_effect={button_effects.spin(360)}
                            disabled={disabled}
                            onClick={() => showcase_controller.log("Button", "click", "effect=spin")}
                            className="gap-1.5"
                        >
                            <RefreshCw size={13} />
                            <span>Spin</span>
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            shape="pill"
                            motion="rubber"
                            click_effect={button_effects.bounce(1, 1.16)}
                            disabled={disabled}
                            onClick={() => showcase_controller.log("Button", "click", "effect=bounce")}
                            className="gap-1.5"
                        >
                            <Sparkles size={13} />
                            <span>Bounce</span>
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            shape="pill"
                            motion="rubber"
                            click_effect={button_effects.nudge(4, 0)}
                            disabled={disabled}
                            onClick={() => showcase_controller.log("Button", "click", "effect=nudge")}
                            className="gap-1.5"
                        >
                            <span>Nudge</span>
                            <ArrowRight size={13} />
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            shape="pill"
                            motion="rubber"
                            click_effect={button_effects.shake(5)}
                            disabled={disabled}
                            onClick={() => showcase_controller.log("Button", "click", "effect=shake")}
                        >
                            Shake
                        </Button>
                    </div>
                </div>
            </StageSection>

            <StageSection
                title="Variant & Size Matrix"
                description="Side-by-side comparison across all five semantic variants and pill scales."
            >
                <div className="flex flex-col gap-5 rounded-3xl border border-ui-border bg-ui-fill-faint p-5 sm:p-6">
                    <div className="flex flex-wrap items-center gap-3">
                        {BUTTON_VARIANTS.map((item) => (
                            <Button
                                key={item}
                                variant={item}
                                size="md"
                                disabled={disabled}
                                onClick={() => showcase_controller.log("Button", "click", `matrix=${item}`)}
                            >
                                {item}
                            </Button>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 border-t border-ui-separator pt-5">
                        <Button
                            variant="secondary"
                            size="xs"
                            shape="pill"
                            disabled={disabled}
                            onClick={() => showcase_controller.log("Button", "click", "size=xs shape=pill")}
                        >
                            Extra Small Pill
                        </Button>
                        <Button
                            variant="secondary"
                            size="sm"
                            shape="pill"
                            disabled={disabled}
                            onClick={() => showcase_controller.log("Button", "click", "size=sm shape=pill")}
                        >
                            Small Pill
                        </Button>
                        <Button
                            variant="primary"
                            size="md"
                            shape="pill"
                            disabled={disabled}
                            onClick={() => showcase_controller.log("Button", "click", "size=md shape=pill")}
                        >
                            Medium Pill
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            shape="pill"
                            aria-label="Icon pill button"
                            disabled={disabled}
                            onClick={() => showcase_controller.log("Button", "click", "size=icon shape=pill")}
                        >
                            <Sparkles size={15} />
                        </Button>
                    </div>
                </div>
            </StageSection>
        </div>
    )
}

/** Dedicated Switch stage covering controlled, uncontrolled, and disabled states. */
function SwitchDemo() {
    const [checked, set_checked] = useState(true)
    const [disabled, set_disabled] = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="flex w-full max-w-sm items-center justify-between gap-4 rounded-2xl border border-ui-border bg-background px-5 py-4">
                    <div>
                        <Text as="div" variant="headline">
                            Native Switch
                        </Text>
                        <Text as="div" variant="caption" tone="secondary" mono className="mt-0.5">
                            checked={String(checked)}
                            {disabled ? " · disabled" : ""}
                        </Text>
                    </div>
                    <Switch
                        checked={checked}
                        disabled={disabled}
                        on_change={(next) => {
                            set_checked(next)
                            showcase_controller.log("Switch", "change", `controlled=${next}`)
                        }}
                    />
                </div>
            </StageCanvas>

            <StageControls>
                <StageControlRow label="Checked" description="Programmatically toggle controlled state">
                    <Switch checked={checked} on_change={set_checked} />
                </StageControlRow>
                <StageControlRow label="Disabled" description="Disable user interaction on the primary switch">
                    <Switch checked={disabled} on_change={set_disabled} />
                </StageControlRow>
            </StageControls>

            <StageSection
                title="State Variations"
                description="Uncontrolled default_checked behavior and locked disabled appearances."
            >
                <div className="grid gap-3 sm:grid-cols-3">
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-ui-border bg-background px-4 py-3.5">
                        <div>
                            <Text as="div" variant="body" weight="medium">
                                Uncontrolled
                            </Text>
                            <Text as="div" variant="caption" tone="secondary">
                                default_checked=false
                            </Text>
                        </div>
                        <Switch
                            default_checked={false}
                            on_change={(next) => showcase_controller.log("Switch", "change", `uncontrolled=${next}`)}
                        />
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-ui-border bg-background px-4 py-3.5">
                        <Text variant="body" tone="secondary">
                            Disabled (Off)
                        </Text>
                        <Switch checked={false} disabled={true} />
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-ui-border bg-background px-4 py-3.5">
                        <Text variant="body" tone="secondary">
                            Disabled (On)
                        </Text>
                        <Switch checked={true} disabled={true} />
                    </div>
                </div>
            </StageSection>
        </div>
    )
}

const TEXTFIELD_SHAPE_PILLS: ChoicePillItem[] = [
    { value: "field", label: <span className="px-3 py-1 text-xs">Field</span> },
    { value: "pill", label: <span className="px-3 py-1 text-xs">Pill Search</span> }
]

/** Dedicated TextField stage with live shape, icon, clear, and submit toggles. */
function TextFieldDemo() {
    const [field_text, set_field_text] = useState("Prisme Native UI")
    const [shape, set_shape] = useState<"field" | "pill">("field")
    const [show_icon, set_show_icon] = useState(false)
    const [show_submit, set_show_submit] = useState(true)
    const [last_submit, set_last_submit] = useState<string | null>(null)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="flex w-full max-w-md flex-col gap-3">
                    <TextField
                        shape={shape}
                        value={field_text}
                        on_change={set_field_text}
                        on_submit={(val) => {
                            set_last_submit(val)
                            showcase_controller.log("TextField", "submit", `shape=${shape} value="${val}"`)
                        }}
                        placeholder={shape === "pill" ? "Search components..." : "Type a value..."}
                        icon={show_icon ? <Search size={15} /> : undefined}
                        clear_label="Clear field"
                        clear_icon={<X size={14} />}
                        submit_button={show_submit ? <ArrowRight size={15} /> : undefined}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                        <Text variant="footnote" tone="tertiary" mono>
                            length={field_text.length}
                        </Text>
                        <Text variant="footnote" tone="tertiary" mono>
                            {last_submit !== null ? `last_submit="${last_submit}"` : "Press Enter to submit"}
                        </Text>
                    </div>
                </div>
            </StageCanvas>

            <StageControls>
                <StageControlRow label="Shape">
                    <ChoicePills
                        options={TEXTFIELD_SHAPE_PILLS}
                        value={shape}
                        on_change={(next) => {
                            if (next) {
                                const next_shape = next as "field" | "pill"
                                set_shape(next_shape)
                                set_show_icon(next_shape === "pill")
                            }
                        }}
                    />
                </StageControlRow>
                <StageControlRow label="Leading Icon" description="Displays search icon inside the input">
                    <Switch checked={show_icon} on_change={set_show_icon} />
                </StageControlRow>
                <StageControlRow label="Submit Button" description="Shows trailing action trigger">
                    <Switch checked={show_submit} on_change={set_show_submit} />
                </StageControlRow>
            </StageControls>
        </div>
    )
}

const SELECT_OPTIONS: SelectOption<string>[] = [
    {
        value: "auto",
        label: "Automatic",
        description: "Use native adapter when available",
        icon: <Sparkles size={14} />
    },
    { value: "web", label: "Web Fallback", description: "Force pure web rendering", icon: <Layers size={14} /> },
    { value: "compact", label: "Compact Density", description: "Tighter control metrics", icon: <Filter size={14} /> },
    { value: "locked", label: "Disabled Option", description: "Cannot be selected", disabled: true }
]

const SELECT_PLACEMENT_PILLS: ChoicePillItem[] = [
    { value: "bottom", label: <span className="px-3 py-1 text-xs">Bottom</span> },
    { value: "top", label: <span className="px-3 py-1 text-xs">Top</span> }
]

const SELECT_ALIGN_PILLS: ChoicePillItem[] = [
    { value: "left", label: <span className="px-3 py-1 text-xs">Left</span> },
    { value: "right", label: <span className="px-3 py-1 text-xs">Right</span> }
]

/** Centered Select stage with ample vertical clearance for top and bottom dropdowns. */
function SelectDemo() {
    const [selected_value, set_selected_value] = useState("auto")
    const [placement, set_placement] = useState<"bottom" | "top">("bottom")
    const [align, set_align] = useState<"left" | "right">("left")
    const [disabled, set_disabled] = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas min_height="tall">
                <Select
                    aria_label="Render mode"
                    options={SELECT_OPTIONS}
                    value={selected_value}
                    position={`${placement}-${align}`}
                    disabled={disabled}
                    indicator={<ChevronDown size={14} />}
                    selected_indicator={<Check size={14} />}
                    on_change={(value) => {
                        set_selected_value(value)
                        showcase_controller.log("Select", "change", `${placement}-${align}=${value}`)
                    }}
                />
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        value={selected_value}
                    </Badge>
                }
            >
                <StageControlRow label="Dropdown Placement" description="Open menu below or above the trigger">
                    <ChoicePills
                        options={SELECT_PLACEMENT_PILLS}
                        value={placement}
                        on_change={(next) => {
                            if (next) set_placement(next as "bottom" | "top")
                        }}
                    />
                </StageControlRow>
                <StageControlRow label="Horizontal Align">
                    <ChoicePills
                        options={SELECT_ALIGN_PILLS}
                        value={align}
                        on_change={(next) => {
                            if (next) set_align(next as "left" | "right")
                        }}
                    />
                </StageControlRow>
                <StageControlRow label="Disabled">
                    <Switch checked={disabled} on_change={set_disabled} />
                </StageControlRow>
            </StageControls>
        </div>
    )
}

const PILL_ITEMS: ChoicePillItem[] = [
    {
        value: "all",
        label: (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs">
                <Compass size={13} />
                <span>Explore</span>
            </span>
        )
    },
    {
        value: "trending",
        label: (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs">
                <Flame size={13} />
                <span>Trending</span>
            </span>
        )
    },
    {
        value: "filtered",
        label: (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs">
                <SlidersHorizontal size={13} />
                <span>Filtered</span>
            </span>
        )
    }
]

/** Dedicated ChoicePills stage highlighting toggleable single-selection and clear-on-retap. */
function ChoicePillsDemo() {
    const [selected_pill, set_selected_pill] = useState<string | null>("all")

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <div className="flex flex-col items-center gap-4">
                    <ChoicePills
                        options={PILL_ITEMS}
                        value={selected_pill}
                        on_change={(next) => {
                            set_selected_pill(next)
                            showcase_controller.log("ChoicePills", "change", next ?? "null")
                        }}
                    />
                    <Text variant="caption" tone="secondary">
                        Tap the active pill again to clear selection back to null.
                    </Text>
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        value={selected_pill ?? "null"}
                    </Badge>
                }
            >
                <StageControlRow label="Quick State" description="Reset or clear the active pill programmatically">
                    <Button variant="secondary" size="xs" shape="pill" onClick={() => set_selected_pill("all")}>
                        Select Explore
                    </Button>
                    <Button
                        variant="outline"
                        size="xs"
                        shape="pill"
                        motion="rubber"
                        onClick={() => set_selected_pill(null)}
                    >
                        Clear (null)
                    </Button>
                </StageControlRow>
            </StageControls>
        </div>
    )
}

/** Dedicated standalone Menu stage with sections, badges, selection, and destructive action. */
function MenuDemo() {
    const [selected_menu_key, set_selected_menu_key] = useState("inspector")
    const [show_chrome, set_show_chrome] = useState(true)

    const menu_sections: MenuSection[] = [
        {
            key: "workspace",
            title: "Workspace",
            caption: "Standalone Menu with sections, selection highlight, and haptic rows",
            items: [
                {
                    key: "inspector",
                    label: "Native Inspector",
                    description: "Inspect registered iOS handlers",
                    icon: <Sparkles size={15} />,
                    badge: (
                        <Badge tone="subtle" shape="pill" mono>
                            LIVE
                        </Badge>
                    ),
                    trailing: <ChevronRight size={14} className="text-ui-label-tertiary" />
                },
                {
                    key: "presets",
                    label: "Interaction Presets",
                    description: "Configure touch and keyboard defaults",
                    icon: <SlidersHorizontal size={15} />,
                    trailing: <ChevronRight size={14} className="text-ui-label-tertiary" />
                },
                {
                    key: "readonly",
                    label: "Disabled Entry",
                    description: "Verifies disabled cursor and pointer suppression",
                    disabled: true
                }
            ]
        },
        {
            key: "danger",
            items: [
                {
                    key: "reset",
                    label: "Reset Playground State",
                    icon: <Trash2 size={15} />,
                    tone: "destructive"
                }
            ]
        }
    ]

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas min_height="tall">
                <Menu
                    className="w-full max-w-sm"
                    selected_key={selected_menu_key}
                    header={
                        show_chrome ? (
                            <Text variant="overline" tone="tertiary" mono>
                                PRISME MENU
                            </Text>
                        ) : undefined
                    }
                    footer={
                        show_chrome ? (
                            <Text variant="footnote" tone="tertiary" mono>
                                selected_key=&quot;{selected_menu_key}&quot;
                            </Text>
                        ) : undefined
                    }
                    sections={menu_sections}
                    on_select={(key) => {
                        if (key === "reset") {
                            set_selected_menu_key("inspector")
                            showcase_controller.log("Menu", "select", "reset -> inspector")
                            return
                        }
                        set_selected_menu_key(key)
                        showcase_controller.log("Menu", "select", key)
                    }}
                />
            </StageCanvas>

            <StageControls>
                <StageControlRow label="Header & Footer" description="Toggle top label and bottom status footer">
                    <Switch checked={show_chrome} on_change={set_show_chrome} />
                </StageControlRow>
            </StageControls>
        </div>
    )
}

/** Spacious tactile surface pads for testing HapticContainer enabled vs disabled feedback. */
function HapticContainerDemo() {
    const [haptic_taps, set_haptic_taps] = useState(0)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="grid gap-4 sm:grid-cols-2">
                    <button
                        type="button"
                        onClick={() => {
                            const next = haptic_taps + 1
                            set_haptic_taps(next)
                            showcase_controller.log("HapticContainer", "tap", `enabled count=${next}`)
                        }}
                        className="cursor-pointer rounded-3xl border border-ui-border bg-background p-6 text-left transition-colors hover:bg-ui-fill-subtle active:scale-[0.99]"
                    >
                        <HapticContainer>
                            <div className="flex flex-col gap-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-ui-border bg-ui-fill-faint text-ui-label">
                                        <Vibrate size={18} />
                                    </div>
                                    <Badge tone="solid" shape="pill" mono>
                                        {haptic_taps} taps
                                    </Badge>
                                </div>
                                <div>
                                    <Text as="div" variant="headline">
                                        Active Haptic Surface
                                    </Text>
                                    <Text as="p" variant="caption" tone="secondary" className="mt-1">
                                        Emits iOS native switch haptics or non-iOS vibration feedback on tap.
                                    </Text>
                                </div>
                            </div>
                        </HapticContainer>
                    </button>

                    <button
                        type="button"
                        disabled={true}
                        className="cursor-not-allowed rounded-3xl border border-ui-border bg-background p-6 text-left opacity-45"
                    >
                        <HapticContainer disabled={true}>
                            <div className="flex flex-col gap-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-ui-border bg-ui-fill-faint text-ui-label-tertiary">
                                        <Vibrate size={18} />
                                    </div>
                                    <Badge tone="subtle" shape="pill" mono>
                                        DISABLED
                                    </Badge>
                                </div>
                                <div>
                                    <Text as="div" variant="headline">
                                        Disabled Haptic Surface
                                    </Text>
                                    <Text as="p" variant="caption" tone="secondary" className="mt-1">
                                        Haptics and pointer interactions are suppressed when disabled is true.
                                    </Text>
                                </div>
                            </div>
                        </HapticContainer>
                    </button>
                </div>
            </StageCanvas>
        </div>
    )
}

export { ButtonDemo, ChoicePillsDemo, HapticContainerDemo, MenuDemo, SelectDemo, SwitchDemo, TextFieldDemo }
