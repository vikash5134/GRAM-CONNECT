import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-forest-100 text-forest-700',
        secondary: 'bg-sage-200 text-earth-700',
        destructive: 'bg-red-100 text-red-700',
        outline: 'border border-ivory-300 text-earth-600',
        gold: 'bg-gold-100 text-gold-700',
        terracotta: 'bg-terracotta-100 text-terracotta-700',
        success: 'bg-forest-100 text-forest-700',
        warning: 'bg-gold-100 text-gold-700',
        error: 'bg-red-100 text-red-700',
        info: 'bg-blue-100 text-blue-700',
        purple: 'bg-purple-100 text-purple-700',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
