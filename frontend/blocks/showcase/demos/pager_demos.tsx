"use client"

import { useState } from "react"
import { Badge, Button, Pager, Text } from "@/components"
import { showcase_controller } from "@/core/controllers"
import { StageCanvas, StageControlRow, StageControls } from "../ShowcaseLayout"

const PAGES = [
    { label: "One", surface_class: "bg-ui-surface" },
    { label: "Two", surface_class: "bg-ui-fill-subtle" },
    { label: "Three", surface_class: "bg-ui-fill-faint" }
]

function PagerDemo() {
    const [index, set_index] = useState(0)

    return (
        <div className="flex w-full flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="mx-auto w-full max-w-sm">
                    <Pager
                        index={index}
                        on_change={(next) => {
                            set_index(next)
                            showcase_controller.log("Pager", "change", String(next))
                        }}
                    >
                        {PAGES.map((page) => (
                            <div
                                key={page.label}
                                className={`flex h-44 items-center justify-center rounded-2xl border border-ui-border ${page.surface_class}`}
                            >
                                <Text variant="title">{page.label}</Text>
                            </div>
                        ))}
                    </Pager>
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {index + 1} / {PAGES.length}
                    </Badge>
                }
            >
                <StageControlRow label="Page" description="Sets the page from outside the pager.">
                    {PAGES.map((page, page_index) => (
                        <Button key={page.label} variant="secondary" size="xs" onClick={() => set_index(page_index)}>
                            {page.label}
                        </Button>
                    ))}
                </StageControlRow>
            </StageControls>
        </div>
    )
}

export { PagerDemo }
