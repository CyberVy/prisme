"use client"

import { join_classes } from "../utils"

import type { Ref } from "react"

export type PreloaderSize = "sm" | "md"

export type PreloaderProps = {
    size?: PreloaderSize
    aria_label?: string
    className?: string
    ref?: Ref<HTMLDivElement>
}

const SIZE_CLASS: Record<PreloaderSize, string> = {
    sm: "size-5",
    md: "size-8"
}

/** Ring spinner. sm is 20px and md is 32px. The spin animates transform only. */
function Preloader({ size = "md", aria_label = "Loading", className, ref }: PreloaderProps) {
    return (
        <div
            ref={ref}
            role="status"
            aria-label={aria_label}
            className={join_classes("inline-flex shrink-0 items-center justify-center", SIZE_CLASS[size], className)}
        >
            <svg viewBox="0 0 24 24" className="size-full origin-center animate-spin" aria-hidden="true" fill="none">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity={0.2} strokeWidth="2.5" />
                <circle
                    cx="12"
                    cy="12"
                    r="9"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    pathLength="100"
                    strokeDasharray="28 72"
                />
            </svg>
        </div>
    )
}

export { Preloader }
