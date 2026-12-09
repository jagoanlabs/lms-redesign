import * as React from 'react'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | 'default'
    | 'primary'
    | 'lime'
    | 'secondary'
    | 'success'
    | 'warning'
    | 'destructive'
    | 'neutral'
    | 'outline'
    | 'eyebrow'
    | 'chip'
}

export declare const Badge: React.FC<BadgeProps>
