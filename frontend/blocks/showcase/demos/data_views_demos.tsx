"use client"

import { useState } from "react"
import { AreaChart, Badge, Button, DataTable, PieChart } from "@/components"
import { showcase_controller } from "@/core/controllers"
import { StageCanvas, StageControlRow, StageControls } from "../ShowcaseLayout"

import type { DataTableColumn, PieChartSlice } from "@/components"

type LibraryRow = {
    id: string
    title: string
    artist: string
    album: string
    plays: number
}

const LIBRARY: LibraryRow[] = [
    { id: "morning", title: "Morning", artist: "Ada", album: "First Light", plays: 1280 },
    { id: "night", title: "Night Drive", artist: "Ken", album: "Low Noise", plays: 860 },
    { id: "coast", title: "Coast", artist: "Mina", album: "Open Water", plays: 430 },
    { id: "static", title: "Static", artist: "Jules", album: "Room Tone", plays: 210 }
]

const COLUMNS: DataTableColumn<LibraryRow>[] = [
    { key: "title", title: "Title" },
    { key: "artist", title: "Artist" },
    { key: "album", title: "Album" },
    { key: "plays", title: "Plays" }
]

function DataTableDemo() {
    const [rows, set_rows] = useState(LIBRARY)
    const [selected, set_selected] = useState("")

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="mx-auto w-full max-w-lg">
                    <DataTable
                        columns={COLUMNS}
                        rows={rows}
                        on_row_click={(row) => {
                            set_selected(row.title)
                            showcase_controller.log("DataTable", "row", row.title)
                        }}
                    />
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {selected || "none"}
                    </Badge>
                }
            >
                <StageControlRow label="Rows" description="Header stays when the list is empty.">
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                            set_rows(LIBRARY)
                            showcase_controller.log("DataTable", "rows", "restore")
                        }}
                    >
                        Restore
                    </Button>
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                            set_rows([])
                            showcase_controller.log("DataTable", "rows", "clear")
                        }}
                    >
                        Clear
                    </Button>
                </StageControlRow>
            </StageControls>
        </div>
    )
}

const PLAYS = [8, 22, 0, 40, 18, 12]
const PLAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

function AreaChartDemo() {
    const [values, set_values] = useState(PLAYS)
    const peak = values.reduce((max, value) => Math.max(max, value), 0)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas align="stretch">
                <div className="mx-auto w-full max-w-md">
                    <AreaChart values={values} labels={values.length > 0 ? PLAY_LABELS : undefined} />
                </div>
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {values.length === 0 ? "empty" : `peak ${peak}`}
                    </Badge>
                }
            >
                <StageControlRow label="Series" description="Thursday is the peak. Wednesday is zero.">
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                            set_values(PLAYS)
                            showcase_controller.log("AreaChart", "series", "restore")
                        }}
                    >
                        Restore
                    </Button>
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                            set_values([])
                            showcase_controller.log("AreaChart", "series", "clear")
                        }}
                    >
                        Clear
                    </Button>
                </StageControlRow>
            </StageControls>
        </div>
    )
}

const LISTENING: PieChartSlice[] = [
    { key: "played", value: 42, label: "Played" },
    { key: "queued", value: 24, label: "Queued" },
    { key: "saved", value: 18, label: "Saved" },
    { key: "other", value: 16, label: "Other" }
]

function PieChartDemo() {
    const [omit_other, set_omit_other] = useState(false)
    const slices = LISTENING.map((slice) => (omit_other && slice.key === "other" ? { ...slice, value: 0 } : slice))
    const visible = slices.filter((slice) => slice.value > 0)

    return (
        <div className="flex flex-col gap-6">
            <StageCanvas>
                <PieChart slices={slices} />
            </StageCanvas>

            <StageControls
                badge={
                    <Badge tone="subtle" shape="pill" mono>
                        {visible.length}
                    </Badge>
                }
            >
                <StageControlRow label="Other" description="A zero slice drops out of the pie and the legend.">
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                            set_omit_other((current) => !current)
                            showcase_controller.log("PieChart", "other", omit_other ? "show" : "omit")
                        }}
                    >
                        {omit_other ? "Show" : "Omit"}
                    </Button>
                </StageControlRow>
            </StageControls>
        </div>
    )
}

export { AreaChartDemo, DataTableDemo, PieChartDemo }
