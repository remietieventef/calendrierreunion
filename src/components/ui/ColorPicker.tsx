'use client'

import { useState, useRef, useEffect } from 'react'
import { HexColorPicker } from 'react-colorful'
import { cn } from '@/lib/utils'

interface ColorPickerProps {
  value: string
  onChange: (color: string) => void
  label?: string
  className?: string
}

export function ColorPicker({ value, onChange, label, className }: ColorPickerProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={cn('flex flex-col gap-1.5', className)} ref={ref}>
      {label && (
        <label className="text-sm font-medium text-gray-700">{label}</label>
      )}
      <div className="relative inline-flex">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white px-3 py-2.5 shadow-sm hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
        >
          <span
            className="h-5 w-5 rounded-md border border-black/10 shadow-inner"
            style={{ backgroundColor: value }}
          />
          <span className="text-sm font-mono text-gray-700">{value}</span>
        </button>

        {open && (
          <div className="absolute top-full left-0 z-50 mt-2 rounded-2xl bg-white p-3 shadow-2xl border border-gray-100">
            <HexColorPicker color={value} onChange={onChange} />
            <div className="mt-3 flex items-center gap-2">
              <label className="text-xs text-gray-500 font-mono">HEX</label>
              <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="flex-1 rounded-lg border border-gray-200 px-2 py-1 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                maxLength={7}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
