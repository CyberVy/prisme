"use client"

import { useState } from "react"
import { Badge, Button, PhotoBrowser, Text } from "@/components"
import { showcase_controller } from "@/core/controllers"
import { StageCanvas, StageControlRow, StageControls } from "../ShowcaseLayout"

import type { PhotoBrowserItem } from "@/components"

const PHOTOS: PhotoBrowserItem[] = [
    { key: "north", src: "", alt: "North" },
    { key: "east", src: "", alt: "East" },
    { key: "south", src: "", alt: "South" }
]

function PhotoBrowserDemo() {
    const [open, set_open] = useState(false)
    const [index, set_index] = useState(0)
    const [single, set_single] = useState(false)
    const items = single ? PHOTOS.slice(0, 1) : PHOTOS
    const shown_index = Math.min(index, Math.max(0, items.length - 1))

    return (
        <div className="flex w-full flex-col gap-6">
            <StageCanvas>
                <div className="flex flex-col items-center gap-3">
                    <Text variant="caption" tone="secondary" mono>
                        {shown_index + 1} / {items.length}
                    </Text>
                    <Button
                        variant="secondary"
                        onClick={() => {
                            set_open(true)
                            showcase_controller.log("PhotoBrowser", "open", String(shown_index))
                        }}
                    >
                        Open
                    </Button>
                </div>
            </StageCanvas>

            <PhotoBrowser
                open={open}
                items={items}
                index={shown_index}
                on_close={() => {
                    set_open(false)
                    showcase_controller.log("PhotoBrowser", "close", String(shown_index))
                }}
                on_index_change={(next) => {
                    set_index(next)
                    showcase_controller.log("PhotoBrowser", "index", String(next))
                }}
            />

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {shown_index + 1} / {items.length}
                    </Badge>
                }
            >
                <StageControlRow label="Page" description="Saved by the caller. Closing does not clear it.">
                    {PHOTOS.map((photo, photo_index) => (
                        <Button
                            key={photo.key}
                            variant="secondary"
                            size="xs"
                            disabled={single && photo_index > 0}
                            onClick={() => set_index(photo_index)}
                        >
                            {photo.alt}
                        </Button>
                    ))}
                </StageControlRow>
                <StageControlRow label="Photos" description="One photo hides the pager dots.">
                    <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => {
                            set_single(false)
                            showcase_controller.log("PhotoBrowser", "photos", "3")
                        }}
                    >
                        Three
                    </Button>
                    <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => {
                            set_single(true)
                            showcase_controller.log("PhotoBrowser", "photos", "1")
                        }}
                    >
                        One
                    </Button>
                </StageControlRow>
            </StageControls>
        </div>
    )
}

export { PhotoBrowserDemo }
