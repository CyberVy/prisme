import {
    AlignLeft,
    ArrowDownToLine,
    ArrowLeftRight,
    ArrowUpDown,
    Calendar,
    BellRing,
    Box,
    ChevronDownSquare,
    ChevronsRight,
    ChevronsUpDown,
    GalleryHorizontal,
    GalleryHorizontalEnd,
    Gauge,
    GitCommitVertical,
    ChartArea,
    ChartPie,
    Grid2x2,
    Heading,
    Image as ImageIcon,
    Images,
    Inbox,
    Info,
    Layers,
    LayoutList,
    List,
    ListOrdered,
    ListTree,
    LoaderCircle,
    Maximize2,
    Megaphone,
    Menu as MenuIcon,
    MessageSquare,
    CircleDot,
    CirclePlus,
    Columns3,
    MousePointerClick,
    PanelBottom,
    PanelBottomOpen,
    PanelLeft,
    PanelTop,
    Plus,
    RectangleHorizontal,
    RefreshCw,
    SlidersHorizontal,
    SquareCheck,
    Sparkles,
    SquareDashed,
    SquareStack,
    Tag,
    Table2,
    Tags,
    TextCursor,
    TextCursorInput,
    TextSearch,
    KeyRound,
    ToggleRight,
    Type,
    Vibrate,
    Wand2
} from "lucide-react"
import {
    HorizontalScrollerDemo,
    LazyContainerDemo,
    NestedScreenSwitcherDemo,
    ScrollSentryDemo,
    VirtualGridDemo
} from "./demos/containers_demos"
import { PagerDemo } from "./demos/pager_demos"
import {
    ButtonDemo,
    ChoicePillsDemo,
    HapticContainerDemo,
    MenuDemo,
    SelectDemo,
    SwitchDemo,
    TextFieldDemo
} from "./demos/controls_demos"
import {
    CheckboxDemo,
    FabDemo,
    RadioGroupDemo,
    RangeDemo,
    SegmentedDemo,
    StepperDemo
} from "./demos/form_controls_demos"
import { AutocompleteDemo, TextAreaDemo, TextFieldTypeDemo } from "./demos/text_entry_demos"
import { CalendarDemo, PickerDemo } from "./demos/picker_demos"
import {
    ActionSheetDemo,
    AlertDemo,
    ContextMenuDemo,
    FullscreenSheetDemo,
    ModalDemo,
    PopoverDemo,
    TransitionDemo
} from "./demos/overlays_demos"
import {
    AnimatedGlowTextDemo,
    BadgeDemo,
    CardDemo,
    EmptyStateDemo,
    ImageDemo,
    ListRowDemo,
    SectionHeaderDemo,
    TextDemo
} from "./demos/views_demos"
import {
    BreadcrumbsDemo,
    ChipDemo,
    GaugeDemo,
    PreloaderDemo,
    ProgressBarDemo,
    SkeletonDemo
} from "./demos/status_views_demos"
import { AccordionDemo, ListDemo, TimelineDemo, TreeviewDemo } from "./demos/structure_views_demos"
import { AreaChartDemo, DataTableDemo, PieChartDemo } from "./demos/data_views_demos"
import { ListIndexDemo, PullToRefreshDemo, SortableDemo, SwipeoutDemo } from "./demos/list_gesture_demos"
import { NotificationDemo, PanelDemo, SheetDemo, ToastDemo, TooltipDemo } from "./demos/feedback_overlays_demos"
import { PhotoBrowserDemo } from "./demos/photo_browser_demo"

import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import type { ShowcaseCatalogTabId } from "@/core/controllers"

export type ShowcaseDemoLayout = "canvas" | "viewport"

export interface ShowcaseDemoEntry {
    id: string
    tab: ShowcaseCatalogTabId
    group: string
    title: string
    summary: string
    tag?: string
    layout: ShowcaseDemoLayout
    icon: LucideIcon
    render: () => ReactNode
}

export interface ShowcaseCatalogTabMeta {
    tab: ShowcaseCatalogTabId
    eyebrow: string
    title: string
    description: string
}

export const CATALOG_TAB_META: Record<ShowcaseCatalogTabId, ShowcaseCatalogTabMeta> = {
    overlays: {
        tab: "overlays",
        eyebrow: "PRESENTATION LAYER",
        title: "Overlays & Sheets",
        description: "Dialogs, bottom sheets, context menus, anchored popovers, and hardware transitions."
    },
    controls: {
        tab: "controls",
        eyebrow: "INTERACTIVE CONTROLS",
        title: "Controls & Feedback",
        description: "Buttons, native switches, text inputs, pickers, menus, and tactile haptic surfaces."
    },
    views: {
        tab: "views",
        eyebrow: "VIEWS & CONTAINERS",
        title: "Views, Lists & Observers",
        description: "Typography, media surfaces, cards, virtualized grids, lazy hydration, and scroll observers."
    }
}

export const SHOWCASE_DEMOS: readonly ShowcaseDemoEntry[] = [
    // Overlays & Presentation (12)
    {
        id: "alert",
        tab: "overlays",
        group: "Dialogs & Sheets",
        title: "Alert",
        summary: "Modal confirmation, text input prompt with validation, and multi-action dialogs.",
        tag: "DIALOG",
        layout: "canvas",
        icon: BellRing,
        render: () => <AlertDemo />
    },
    {
        id: "action-sheet",
        tab: "overlays",
        group: "Dialogs & Sheets",
        title: "ActionSheet",
        summary: "Bottom-anchored action list with grabber, destructive rows, and stay-open state updates.",
        tag: "SHEET",
        layout: "canvas",
        icon: PanelBottom,
        render: () => <ActionSheetDemo />
    },
    {
        id: "modal",
        tab: "overlays",
        group: "Dialogs & Sheets",
        title: "Modal",
        summary: "Centered dialog primitive with dimmed scrim, Escape key, and configurable backdrop close.",
        layout: "canvas",
        icon: Layers,
        render: () => <ModalDemo />
    },
    {
        id: "fullscreen-sheet",
        tab: "overlays",
        group: "Dialogs & Sheets",
        title: "FullscreenSheet",
        summary: "Full-viewport sheet presentation with nested Alert and ActionSheet z-index stack verification.",
        tag: "STACK",
        layout: "canvas",
        icon: Maximize2,
        render: () => <FullscreenSheetDemo />
    },
    {
        id: "photo-browser",
        tab: "overlays",
        group: "Dialogs & Sheets",
        title: "PhotoBrowser",
        summary: "Full-screen photos. Swipe to the next one. Closing keeps the caller's page.",
        tag: "SHEET",
        layout: "canvas",
        icon: Images,
        render: () => <PhotoBrowserDemo />
    },
    {
        id: "context-menu",
        tab: "overlays",
        group: "Anchored & Motion",
        title: "ContextMenu",
        summary: "Right-click on desktop or long-press on touch/iOS with tap coexistence and viewport clamping.",
        tag: "GESTURE",
        layout: "canvas",
        icon: MousePointerClick,
        render: () => <ContextMenuDemo />
    },
    {
        id: "popover",
        tab: "overlays",
        group: "Anchored & Motion",
        title: "Popover",
        summary: "Anchored overlay relative to trigger with Escape and outside-pointer dismissal.",
        layout: "canvas",
        icon: PanelTop,
        render: () => <PopoverDemo />
    },
    {
        id: "transition",
        tab: "overlays",
        group: "Anchored & Motion",
        title: "Transition",
        summary: "Standalone GPU enter/exit transition primitive with clean DOM unmount on exit.",
        tag: "MOTION",
        layout: "canvas",
        icon: Wand2,
        render: () => <TransitionDemo />
    },
    {
        id: "toast",
        tab: "overlays",
        group: "Feedback & Panels",
        title: "Toast",
        summary: "Timed message at the top or bottom edge. Null duration stays until dismiss.",
        tag: "TIMED",
        layout: "canvas",
        icon: MessageSquare,
        render: () => <ToastDemo />
    },
    {
        id: "tooltip",
        tab: "overlays",
        group: "Feedback & Panels",
        title: "Tooltip",
        summary: "Hover and focus hint portaled out of the card so overflow cannot clip it.",
        tag: "HOVER",
        layout: "canvas",
        icon: Info,
        render: () => <TooltipDemo />
    },
    {
        id: "notification",
        tab: "overlays",
        group: "Feedback & Panels",
        title: "Notification",
        summary: "Top banner with an action. Backdrop, close, and Escape dismiss it.",
        tag: "BANNER",
        layout: "canvas",
        icon: Megaphone,
        render: () => <NotificationDemo />
    },
    {
        id: "panel",
        tab: "overlays",
        group: "Feedback & Panels",
        title: "Panel",
        summary: "Left or right edge panel. Backdrop, close, and Escape dismiss it.",
        tag: "SIDE",
        layout: "canvas",
        icon: PanelLeft,
        render: () => <PanelDemo />
    },
    {
        id: "sheet",
        tab: "overlays",
        group: "Feedback & Panels",
        title: "Sheet",
        summary: "Bottom content sheet with a grabber. Drag past the threshold to dismiss.",
        tag: "DRAG",
        layout: "canvas",
        icon: PanelBottomOpen,
        render: () => <SheetDemo />
    },

    // Controls & Feedback (7)
    {
        id: "button",
        tab: "controls",
        group: "Actions & Inputs",
        title: "Button",
        summary: "Five semantic variants, four sizes, rounded or pill shapes, and haptic press states.",
        layout: "canvas",
        icon: MousePointerClick,
        render: () => <ButtonDemo />
    },
    {
        id: "switch",
        tab: "controls",
        group: "Actions & Inputs",
        title: "Switch",
        summary: "iOS-style native switch with controlled, uncontrolled, and disabled states.",
        tag: "NATIVE",
        layout: "canvas",
        icon: ToggleRight,
        render: () => <SwitchDemo />
    },
    {
        id: "text-field",
        tab: "controls",
        group: "Actions & Inputs",
        title: "TextField",
        summary: "Controlled field and pill search inputs with clear action, submit trigger, and Enter handling.",
        layout: "canvas",
        icon: TextCursorInput,
        render: () => <TextFieldDemo />
    },
    {
        id: "text-field-type",
        tab: "controls",
        group: "Text Entry",
        title: "TextField type",
        summary: "Native input type pass-through, including a concealed password field.",
        layout: "canvas",
        icon: KeyRound,
        render: () => <TextFieldTypeDemo />
    },
    {
        id: "text-area",
        tab: "controls",
        group: "Text Entry",
        title: "TextArea",
        summary: "Multiline field with controlled text and an uncontrolled default.",
        layout: "canvas",
        icon: TextCursor,
        render: () => <TextAreaDemo />
    },
    {
        id: "autocomplete",
        tab: "controls",
        group: "Text Entry",
        title: "Autocomplete",
        summary: "Filters a static list into a menu and writes the picked value back.",
        layout: "canvas",
        icon: TextSearch,
        render: () => <AutocompleteDemo />
    },
    {
        id: "select",
        tab: "controls",
        group: "Selection & Menus",
        title: "Select",
        summary: "Pull-down option picker composed from Button, Popover, and Menu with top/bottom placement.",
        layout: "canvas",
        icon: ChevronDownSquare,
        render: () => <SelectDemo />
    },
    {
        id: "choice-pills",
        tab: "controls",
        group: "Selection & Menus",
        title: "ChoicePills",
        summary: "Toggleable single-selection pill strip where tapping the active item clears selection.",
        layout: "canvas",
        icon: Tag,
        render: () => <ChoicePillsDemo />
    },
    {
        id: "menu",
        tab: "controls",
        group: "Selection & Menus",
        title: "Menu",
        summary: "Standalone elevated menu with sections, badges, selection highlight, and destructive rows.",
        layout: "canvas",
        icon: MenuIcon,
        render: () => <MenuDemo />
    },
    {
        id: "haptic-container",
        tab: "controls",
        group: "Feedback",
        title: "HapticContainer",
        summary: "Wraps interactive surfaces to emit iOS native switch haptics or vibration feedback.",
        tag: "HAPTIC",
        layout: "canvas",
        icon: Vibrate,
        render: () => <HapticContainerDemo />
    },
    {
        id: "checkbox",
        tab: "controls",
        group: "Form Controls",
        title: "Checkbox",
        summary: "Native checkbox with controlled, indeterminate, and disabled states.",
        layout: "canvas",
        icon: SquareCheck,
        render: () => <CheckboxDemo />
    },
    {
        id: "radio-group",
        tab: "controls",
        group: "Form Controls",
        title: "RadioGroup",
        summary: "Single-choice native radios with a disabled option.",
        layout: "canvas",
        icon: CircleDot,
        render: () => <RadioGroupDemo />
    },
    {
        id: "segmented",
        tab: "controls",
        group: "Form Controls",
        title: "Segmented",
        summary: "Exclusive segmented control that keeps one item selected.",
        layout: "canvas",
        icon: Columns3,
        render: () => <SegmentedDemo />
    },
    {
        id: "stepper",
        tab: "controls",
        group: "Form Controls",
        title: "Stepper",
        summary: "Bounded numeric stepper with min, max, and fractional steps.",
        layout: "canvas",
        icon: Plus,
        render: () => <StepperDemo />
    },
    {
        id: "range",
        tab: "controls",
        group: "Form Controls",
        title: "Range",
        summary: "Single-value native slider with controlled and uncontrolled usage.",
        layout: "canvas",
        icon: SlidersHorizontal,
        render: () => <RangeDemo />
    },
    {
        id: "fab",
        tab: "controls",
        group: "Form Controls",
        title: "Fab",
        summary: "Circular primary action, with or without a label.",
        layout: "canvas",
        icon: CirclePlus,
        render: () => <FabDemo />
    },
    {
        id: "picker",
        tab: "controls",
        group: "Pickers",
        title: "Picker",
        summary: "Multi-column scroll wheel that reports a value after the column settles.",
        layout: "canvas",
        icon: ArrowUpDown,
        render: () => <PickerDemo />
    },
    {
        id: "calendar",
        tab: "controls",
        group: "Pickers",
        title: "Calendar",
        summary: "Single-day month calendar starting Monday, with min and max.",
        layout: "canvas",
        icon: Calendar,
        render: () => <CalendarDemo />
    },

    // Views, Containers & Observers (19)
    {
        id: "text",
        tab: "views",
        group: "Typography & Metadata",
        title: "Text",
        summary: "Complete monochrome typographic scale with tone, weight, and monospace options.",
        layout: "canvas",
        icon: Type,
        render: () => <TextDemo />
    },
    {
        id: "badge",
        tab: "views",
        group: "Typography & Metadata",
        title: "Badge",
        summary: "Compact solid, subtle, and overlay badges in pill or rounded shapes.",
        layout: "canvas",
        icon: Tag,
        render: () => <BadgeDemo />
    },
    {
        id: "animated-glow-text",
        tab: "views",
        group: "Typography & Metadata",
        title: "AnimatedGlowText",
        summary: "Shimmering monochrome sweep typography for active sync and loading labels.",
        layout: "canvas",
        icon: Sparkles,
        render: () => <AnimatedGlowTextDemo />
    },
    {
        id: "section-header",
        tab: "views",
        group: "Typography & Metadata",
        title: "SectionHeader",
        summary: "Structured section heading with optional item count and trailing action button.",
        layout: "canvas",
        icon: Heading,
        render: () => <SectionHeaderDemo />
    },
    {
        id: "image",
        tab: "views",
        group: "Media & Lists",
        title: "Image",
        summary: "Deterministic SVG fallback cover generation and broken remote URL recovery.",
        layout: "canvas",
        icon: ImageIcon,
        render: () => <ImageDemo />
    },
    {
        id: "card",
        tab: "views",
        group: "Media & Lists",
        title: "Card & CardSkeleton",
        summary: "Poster, square, video, dashed slot cards with ContextMenu and zero-CLS skeletons.",
        layout: "canvas",
        icon: SquareStack,
        render: () => <CardDemo />
    },
    {
        id: "list-row",
        tab: "views",
        group: "Media & Lists",
        title: "ListRow & ListRowSkeleton",
        summary: "Plain and filled rows in sm/md sizes with thumbnails, trailing actions, and skeletons.",
        layout: "canvas",
        icon: LayoutList,
        render: () => <ListRowDemo />
    },
    {
        id: "empty-state",
        tab: "views",
        group: "Media & Lists",
        title: "EmptyState",
        summary: "Content-unavailable view modeled after UIContentUnavailableView in full and inline sizes.",
        layout: "canvas",
        icon: Inbox,
        render: () => <EmptyStateDemo />
    },
    {
        id: "breadcrumbs",
        tab: "views",
        group: "Status & Metadata",
        title: "Breadcrumbs",
        summary: "Page trail where earlier crumbs navigate and the last item is the current page.",
        layout: "canvas",
        icon: ChevronsRight,
        render: () => <BreadcrumbsDemo />
    },
    {
        id: "chip",
        tab: "views",
        group: "Status & Metadata",
        title: "Chip",
        summary: "Single label with an optional icon. A remove button appears only when on_remove is set.",
        layout: "canvas",
        icon: Tags,
        render: () => <ChipDemo />
    },
    {
        id: "skeleton",
        tab: "views",
        group: "Status & Metadata",
        title: "Skeleton",
        summary: "Opacity-pulse placeholder in rect, pill, and circle shapes. Size comes from className.",
        layout: "canvas",
        icon: SquareDashed,
        render: () => <SkeletonDemo />
    },
    {
        id: "preloader",
        tab: "views",
        group: "Status & Metadata",
        title: "Preloader",
        summary: "Ring spinner in sm and md. The spin is a transform rotation.",
        layout: "canvas",
        icon: LoaderCircle,
        render: () => <PreloaderDemo />
    },
    {
        id: "progress-bar",
        tab: "views",
        group: "Status & Metadata",
        title: "ProgressBar",
        summary: "ScaleX bar for a known value, and a translate loop when progress is unknown.",
        layout: "canvas",
        icon: RectangleHorizontal,
        render: () => <ProgressBarDemo />
    },
    {
        id: "gauge",
        tab: "views",
        group: "Status & Metadata",
        title: "Gauge",
        summary: "currentColor ring meter with a centered label. Empty and full arcs match the value.",
        layout: "canvas",
        icon: Gauge,
        render: () => <GaugeDemo />
    },
    {
        id: "list",
        tab: "views",
        group: "Structure",
        title: "List",
        summary: "Inset group for any rows, with an optional header and footer.",
        layout: "canvas",
        icon: List,
        render: () => <ListDemo />
    },
    {
        id: "accordion",
        tab: "views",
        group: "Structure",
        title: "Accordion",
        summary: "One open section, or several when multiple is on. Disabled sections stay closed.",
        layout: "canvas",
        icon: ChevronsUpDown,
        render: () => <AccordionDemo />
    },
    {
        id: "timeline",
        tab: "views",
        group: "Structure",
        title: "Timeline",
        summary: "Vertical axis. Time and title stay on the same row.",
        layout: "canvas",
        icon: GitCommitVertical,
        render: () => <TimelineDemo />
    },
    {
        id: "treeview",
        tab: "views",
        group: "Structure",
        title: "Treeview",
        summary: "Branches expand and leaves select. Expansion can be controlled or kept inside.",
        layout: "canvas",
        icon: ListTree,
        render: () => <TreeviewDemo />
    },
    {
        id: "data-table",
        tab: "views",
        group: "Data",
        title: "DataTable",
        summary: "Read-only rows. A narrow stage scrolls sideways, and an empty list shows the placeholder.",
        layout: "canvas",
        icon: Table2,
        render: () => <DataTableDemo />
    },
    {
        id: "area-chart",
        tab: "views",
        group: "Data",
        title: "AreaChart",
        summary: "One currentColor area. The peak sits at the top and zero sits on the baseline.",
        layout: "canvas",
        icon: ChartArea,
        render: () => <AreaChartDemo />
    },
    {
        id: "pie-chart",
        tab: "views",
        group: "Data",
        title: "PieChart",
        summary: "Slices share one color at different opacities. A non-positive slice is left out.",
        layout: "canvas",
        icon: ChartPie,
        render: () => <PieChartDemo />
    },
    {
        id: "swipeout",
        tab: "views",
        group: "List Gestures",
        title: "Swipeout",
        summary: "Swipe a row to reveal actions. A short drag snaps shut.",
        tag: "GESTURE",
        layout: "canvas",
        icon: ArrowLeftRight,
        render: () => <SwipeoutDemo />
    },
    {
        id: "sortable",
        tab: "views",
        group: "List Gestures",
        title: "Sortable",
        summary: "Drag the handle to reorder. The list updates when you let go.",
        tag: "GESTURE",
        layout: "canvas",
        icon: ArrowUpDown,
        render: () => <SortableDemo />
    },
    {
        id: "list-index",
        tab: "views",
        group: "List Gestures",
        title: "ListIndex",
        summary: "A letter rail. Dragging it scrolls the matching group.",
        tag: "GESTURE",
        layout: "canvas",
        icon: ListOrdered,
        render: () => <ListIndexDemo />
    },
    {
        id: "pull-to-refresh",
        tab: "views",
        group: "List Gestures",
        title: "PullToRefresh",
        summary: "Pull down at the top. The indicator stays until refresh finishes.",
        tag: "GESTURE",
        layout: "canvas",
        icon: RefreshCw,
        render: () => <PullToRefreshDemo />
    },
    {
        id: "horizontal-scroller",
        tab: "views",
        group: "Layout & Virtualization",
        title: "HorizontalScroller",
        summary: "Touch-isolated horizontal rail preventing swipe gestures from switching root pages.",
        tag: "GESTURE",
        layout: "canvas",
        icon: GalleryHorizontal,
        render: () => <HorizontalScrollerDemo />
    },
    {
        id: "pager",
        tab: "views",
        group: "Layout & Virtualization",
        title: "Pager",
        summary: "One page at a time. Drag to snap, or jump with the dots.",
        tag: "GESTURE",
        layout: "canvas",
        icon: GalleryHorizontalEnd,
        render: () => <PagerDemo />
    },
    {
        id: "nested-view-switcher",
        tab: "views",
        group: "Layout & Virtualization",
        title: "ScreenSwitcher (Nested)",
        summary: "Embedded top-floating ScreenSwitcher verifying swipe mutual exclusion and dual toolbars.",
        tag: "NESTED",
        layout: "canvas",
        icon: AlignLeft,
        render: () => <NestedScreenSwitcherDemo />
    },
    {
        id: "virtual-grid",
        tab: "views",
        group: "Layout & Virtualization",
        title: "VirtualGrid",
        summary: "Full-height windowed grid rendering 240 items with O(1) index jump controls.",
        tag: "VIEWPORT",
        layout: "viewport",
        icon: Grid2x2,
        render: () => <VirtualGridDemo />
    },
    {
        id: "lazy-container",
        tab: "views",
        group: "Observers",
        title: "LazyContainer",
        summary: "Shared IntersectionObserver hydrating visible rows and reverting offscreen rows to skeletons.",
        tag: "VIEWPORT",
        layout: "viewport",
        icon: Box,
        render: () => <LazyContainerDemo />
    },
    {
        id: "scroll-sentry",
        tab: "views",
        group: "Observers",
        title: "ScrollSentry",
        summary: "Edge-triggered sentinel appending stream items as you reach the bottom of the viewport.",
        tag: "VIEWPORT",
        layout: "viewport",
        icon: ArrowDownToLine,
        render: () => <ScrollSentryDemo />
    }
]

export function get_tab_demos(tab: ShowcaseCatalogTabId): ShowcaseDemoEntry[] {
    return SHOWCASE_DEMOS.filter((entry) => entry.tab === tab)
}

export function find_demo_by_id(demo_id: string | null): ShowcaseDemoEntry | null {
    if (!demo_id) return null
    return SHOWCASE_DEMOS.find((entry) => entry.id === demo_id) ?? null
}

export function group_demos(entries: readonly ShowcaseDemoEntry[]): { group: string; items: ShowcaseDemoEntry[] }[] {
    const groups: { group: string; items: ShowcaseDemoEntry[] }[] = []
    for (const entry of entries) {
        const existing = groups.find((bucket) => bucket.group === entry.group)
        if (existing) {
            existing.items.push(entry)
        } else {
            groups.push({ group: entry.group, items: [entry] })
        }
    }
    return groups
}

export function get_tab_demo_count(tab: ShowcaseCatalogTabId): number {
    return SHOWCASE_DEMOS.filter((entry) => entry.tab === tab).length
}
