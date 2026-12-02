import * as React from 'react'

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'eyebrow' | 'chip'
}

export declare const Badge: React.FC<BadgeProps>
