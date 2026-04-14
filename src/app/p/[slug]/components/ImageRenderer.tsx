import type { Module } from '@/types'
import { cn } from '@/lib/utils'
import Image from 'next/image'

interface ImageRendererProps {
  module: Module
}

export function ImageRenderer({ module }: ImageRendererProps) {
  if (!module.image_url) return null

  const alignClass =
    module.image_alignment === 'left'
      ? 'mr-auto'
      : module.image_alignment === 'right'
      ? 'ml-auto'
      : 'mx-auto'

  const shapeClass =
    module.image_format === 'round'
      ? 'rounded-full'
      : module.image_format === 'banner'
      ? 'rounded-2xl w-full'
      : 'rounded-2xl'

  const sizeClass =
    module.image_format === 'banner'
      ? 'w-full h-48 sm:h-64'
      : module.image_format === 'round'
      ? 'h-32 w-32 sm:h-40 sm:w-40'
      : 'h-48 w-48 sm:h-56 sm:w-56'

  const imageEl = (
    <div className={cn('overflow-hidden', shapeClass, sizeClass, alignClass)}>
      <Image
        src={module.image_url}
        alt={module.image_alt ?? ''}
        width={600}
        height={400}
        className="h-full w-full object-cover"
      />
    </div>
  )

  return (
    <div className="flex flex-col">
      {module.image_link ? (
        <a
          href={module.image_link}
          target="_blank"
          rel="noopener noreferrer"
          className={cn('block hover:opacity-90 transition-opacity', alignClass)}
        >
          {imageEl}
        </a>
      ) : (
        imageEl
      )}
      {module.image_text && (
        <p
          className={cn(
            'mt-2 text-xs text-gray-500',
            module.image_alignment === 'left'
              ? 'text-left'
              : module.image_alignment === 'right'
              ? 'text-right'
              : 'text-center'
          )}
        >
          {module.image_text}
        </p>
      )}
    </div>
  )
}
