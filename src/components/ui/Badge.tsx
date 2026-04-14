import { cn } from '@/lib/utils'

type BadgeVariant = 'active' | 'draft' | 'archived' | 'published'

interface BadgeProps {
  variant: BadgeVariant
  children?: React.ReactNode
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  active: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  draft: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  archived: 'bg-gray-100 text-gray-600 ring-1 ring-gray-200',
  published: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
}

const variantLabels: Record<BadgeVariant, string> = {
  active: 'Actif',
  draft: 'Brouillon',
  archived: 'Archivé',
  published: 'Publié',
}

const dotColors: Record<BadgeVariant, string> = {
  active: 'bg-emerald-500',
  draft: 'bg-amber-500',
  archived: 'bg-gray-400',
  published: 'bg-blue-500',
}

export function Badge({ variant, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        variantClasses[variant],
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', dotColors[variant])} />
      {children ?? variantLabels[variant]}
    </span>
  )
}
