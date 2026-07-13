import { HTMLAttributes, PropsWithChildren } from 'react';

export function Card({ className = '', children, ...props }: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) {
    return (
        <div {...props} className={`rounded-xl border border-border bg-card text-card-foreground shadow-sm ${className}`}>
            {children}
        </div>
    );
}

export function CardHeader({ className = '', children, ...props }: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) {
    return (
        <div {...props} className={`flex flex-col space-y-1.5 p-6 ${className}`}>
            {children}
        </div>
    );
}

export function CardTitle({ className = '', children, ...props }: PropsWithChildren<HTMLAttributes<HTMLHeadingElement>>) {
    return (
        <h3 {...props} className={`font-heading text-lg font-semibold leading-none tracking-tight ${className}`}>
            {children}
        </h3>
    );
}

export function CardContent({ className = '', children, ...props }: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) {
    return (
        <div {...props} className={`p-6 pt-0 ${className}`}>
            {children}
        </div>
    );
}
