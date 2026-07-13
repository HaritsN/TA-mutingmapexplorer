import { HTMLAttributes } from 'react';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    variant?: 'default' | 'secondary' | 'destructive';
}

export default function Badge({ variant = 'default', className = '', children, ...props }: BadgeProps) {
    const variants = {
        default: 'bg-primary text-white',
        secondary: 'bg-muted text-muted-foreground',
        destructive: 'bg-destructive text-white',
    };
    return (
        <span
            {...props}
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${variants[variant]} ${className}`}
        >
            {children}
        </span>
    );
}
