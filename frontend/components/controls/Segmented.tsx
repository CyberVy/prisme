"use client"

import { useState } from "react"
import { HapticContainer } from "../feedback/HapticContainer"
import { join_classes } from "../utils"

import type { KeyboardEvent, ReactNode, Ref } from "react"

export type SegmentedItem = {
    value: string
    label: ReactNode
    disabled?: boolean
}

export type SegmentedProps = {
    items: SegmentedItem[]
    value?: string
    default_value?: string
    disabled?: boolean
    on_change?: (value: string) => void
    className?: string
    ref?: Ref<HTMLDivElement>
}

function Segmented({ items, value, default_value, disabled, on_change, className, ref }: SegmentedProps) {
    const is_controlled = value !== undefined
    const [internal_value, set_internal_value] = useState(default_value ?? items[0]?.value ?? "")
    const current_value = is_controlled ? value : internal_value

    const select_value = (next_value: string) => {
        if (next_value === current_value) return
        if (!is_controlled) set_internal_value(next_value)
        on_change?.(next_value)
    }

    const handle_key_down = (event: KeyboardEvent<HTMLDivElement>) => {
        if (
            event.key !== "ArrowRight" &&
            event.key !== "ArrowDown" &&
            event.key !== "ArrowLeft" &&
            event.key !== "ArrowUp"
        ) {
            return
        }
        const enabled_items = items.filter((item) => !item.disabled && !disabled)
        const current_index = enabled_items.findIndex((item) => item.value === current_value)
        if (current_index < 0 || enabled_items.length === 0) return

        const direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1
        const next_index = (current_index + direction + enabled_items.length) % enabled_items.length
        event.preventDefault()
        const next_value = enabled_items[next_index].value
        select_value(next_value)
        const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-segment]")
        Array.from(buttons)
            .find((button) => button.dataset.segment === next_value)
            ?.focus()
    }

    return (
        <div
            ref={ref}
            role="radiogroup"
            onKeyDown={handle_key_down}
            className={join_classes("inline-flex rounded-full bg-ui-fill-subtle p-1", className)}
        >
            {items.map((item) => {
                const is_selected = item.value === current_value
                const is_disabled = Boolean(disabled || item.disabled)
                return (
                    <button
                        key={item.value}
                        type="button"
                        role="radio"
                        data-segment={item.value}
                        aria-checked={is_selected}
                        disabled={is_disabled}
                        tabIndex={is_selected ? 0 : -1}
                        onClick={() => select_value(item.value)}
                        className={join_classes(
                            "inline-flex items-center justify-center rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                            is_disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer",
                            is_selected
                                ? "bg-ui-fill-solid text-ui-label-inverse"
                                : "text-ui-label-secondary hover:text-ui-label"
                        )}
                    >
                        <HapticContainer disabled={is_disabled}>
                            <span className="inline-flex items-center">{item.label}</span>
                        </HapticContainer>
                    </button>
                )
            })}
        </div>
    )
}

export { Segmented }
