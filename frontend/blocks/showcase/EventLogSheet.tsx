"use client"

import { Terminal, Trash2, X } from "lucide-react"
import { Badge, Button, EmptyState, FullscreenSheet, Text } from "@/components"
import { useController } from "@/components/hooks"
import { INITIAL_SHOWCASE_STATE, showcase_controller } from "@/core/controllers"

/** Fullscreen sheet displaying live component callbacks, native bridge calls, and user interactions. */
function EventLogSheet() {
    const is_log_open = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.is_log_open,
        server_snapshot: INITIAL_SHOWCASE_STATE.is_log_open
    })
    const events = useController(showcase_controller, {
        events: "change",
        selector: (state) => state.events,
        server_snapshot: INITIAL_SHOWCASE_STATE.events
    })

    return (
        <FullscreenSheet
            open={is_log_open}
            on_close={() => showcase_controller.set_log_open(false)}
            z_index={80}
            className="flex flex-col"
        >
            <div className="mx-auto flex h-full w-full max-w-3xl flex-col px-4 pt-[calc(1rem+var(--ui-top-clearance))] pb-[calc(1.25rem+var(--ui-safe-bottom))] sm:px-6">
                <div className="flex items-center justify-between gap-3 border-b border-ui-separator pb-4">
                    <div className="flex items-center gap-2.5">
                        <Terminal size={18} className="text-ui-label-secondary" />
                        <Text as="h2" variant="headline">
                            Event Log
                        </Text>
                        <Badge tone="subtle" shape="pill" mono>
                            {events.length}
                        </Badge>
                    </div>
                    <div className="flex items-center gap-2.5">
                        <Button
                            variant="outline"
                            size="xs"
                            shape="pill"
                            disabled={events.length === 0}
                            onClick={() => showcase_controller.clear_logs()}
                            className="gap-1.5"
                        >
                            <Trash2 size={12} />
                            <span>Clear</span>
                        </Button>
                        <Button
                            variant="secondary"
                            size="icon"
                            shape="pill"
                            aria-label="Close event log"
                            onClick={() => showcase_controller.set_log_open(false)}
                        >
                            <X size={16} />
                        </Button>
                    </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto py-4">
                    {events.length === 0 ? (
                        <EmptyState
                            icon={<Terminal size={28} />}
                            title="No events recorded yet"
                            description="Interact with any component across the showcase to inspect callbacks and native bridge responses here."
                        />
                    ) : (
                        <div className="flex flex-col gap-2">
                            {events.map((entry) => (
                                <div
                                    key={entry.id}
                                    className="flex flex-col gap-1.5 rounded-2xl border border-ui-border bg-ui-fill-faint px-3.5 py-2.5"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex min-w-0 items-center gap-2">
                                            <Badge tone="solid" shape="pill" mono>
                                                {entry.source}
                                            </Badge>
                                            <Text variant="callout" weight="semibold" truncate>
                                                {entry.action}
                                            </Text>
                                        </div>
                                        <Text variant="footnote" tone="tertiary" mono className="shrink-0">
                                            {entry.timestamp}
                                        </Text>
                                    </div>
                                    {entry.detail && (
                                        <Text as="div" variant="caption" tone="secondary" mono className="break-all">
                                            {entry.detail}
                                        </Text>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </FullscreenSheet>
    )
}

export { EventLogSheet }
