import Link from 'next/link'
import { ReactNode } from 'react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Utils
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

// Button
export function Button({ className, variant = 'primary', size = 'md', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'outline', size?: 'sm' | 'md' | 'lg' }) {
    const variants = {
        primary: 'bg-blue-600 text-white hover:bg-blue-700',
        secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200',
        danger: 'bg-red-500 text-white hover:bg-red-600',
        outline: 'border border-gray-300 text-gray-700 hover:bg-gray-50'
    }
    const sizes = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-base',
        lg: 'px-6 py-3 text-lg'
    }

    return (
        <button
            className={cn('inline-flex items-center justify-center rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed', variants[variant], sizes[size], className)}
            {...props}
        />
    )
}

// Input
export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            className={cn('flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50', className)}
            {...props}
        />
    )
}

// Card
export function Card({ className, children }: { className?: string, children: ReactNode }) {
    return (
        <div className={cn('rounded-lg border border-gray-200 bg-white shadow-sm', className)}>
            {children}
        </div>
    )
}

// Layout
export function AppLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link href="/" className="text-xl font-bold text-gray-900 truncate mr-2">
                        ⚽️ 紅白戦
                    </Link>
                    <nav className="flex space-x-2 md:space-x-4">
                        <Link href="/matches" className="text-xs md:text-sm font-medium text-gray-600 hover:text-blue-600 px-2 py-1 bg-gray-50 rounded">試合</Link>
                        <Link href="/players" className="text-xs md:text-sm font-medium text-gray-600 hover:text-blue-600 px-2 py-1 bg-gray-50 rounded">選手</Link>
                        <Link href="/rankings" className="text-xs md:text-sm font-medium text-gray-600 hover:text-blue-600 px-2 py-1 bg-gray-50 rounded">順位</Link>
                    </nav>
                </div>
            </header>
            <main className="container mx-auto px-4 py-8">
                {children}
            </main>
        </div>
    )
}
