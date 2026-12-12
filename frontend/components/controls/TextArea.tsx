"use client"

import { useState } from "react"
import { join_classes } from "../utils"

import type { Ref } from "react"

export type TextAreaProps = {
    value?: string
    default_value?: string
    placeholder?: string
    rows?: number
    disabled?: boolean
    on_change?: (value: string) => void
    className?: string
    ref?: Ref<HTMLTextAreaElement>
}

function TextArea({
    value: controlled_value,
    default_value = "",
    placeholder,
    rows = 4,
    disabled,
    on_change,
    className,
    ref
}: TextAreaProps) {
    const [internal_value, set_internal_value] = useState(
        controlled_value !== undefined ? controlled_value : default_value
    )
    const [prev_controlled_value, set_prev_controlled_value] = useState(controlled_value)

    if (controlled_value !== prev_controlled_value) {
        set_prev_controlled_value(controlled_value)
        if (controlled_value !== undefined) {
            set_internal_value(controlled_value)
        }
    }

    const is_controlled = controlled_value !== undefined
    const current_value = is_controlled ? controlled_value : internal_value

    const handle_change = (next_value: string) => {
        if (!is_controlled) set_internal_value(next_value)
        on_change?.(next_value)
    }

    return (
        <textarea
            ref={ref}
            rows={rows}
            disabled={disabled}
            placeholder={placeholder}
            value={current_value}
            onChange={(event) => handle_change(event.target.value)}
            className={join_classes(
                "w-full resize-y rounded-xl border border-ui-border bg-transparent px-3.5 py-2 text-sm text-ui-label-strong placeholder:text-ui-label-tertiary focus:outline-none focus:ring-1 focus:ring-ui-border-strong disabled:cursor-not-allowed disabled:opacity-45",
                className
            )}
        />
    )
}

export { TextArea }
