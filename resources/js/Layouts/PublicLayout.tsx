import { Link, usePage } from '@inertiajs/react';
import { Map, Menu, X } from 'lucide-react';
import { PropsWithChildren, useState } from 'react';

const navItems = [
    { label: 'Beranda',        href: '/'        },
    { label: 'Peta',           href: '/peta'    },
    { label: 'Daftar Kampung', href: '/villages' },
    { label: 'Berita',         href: '/berita'  },
    { label: 'Tentang',        href: '/about'   },
];

export default function PublicLayout({ children, noFooter }: PropsWithChildren<{ noFooter?: boolean }>) {
    const { url } = usePage();
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="min-h-screen flex flex-col bg-background">
            {/* Navbar */}
            <header className="sticky top-0 z-50 glass-panel">
                <div className="container flex h-16 items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                            <Map className="h-5 w-5 text-white" />
                        </div>
                        <span className="font-heading text-lg font-bold text-foreground">
                            Muting <span className="text-gradient">Map Explorer</span>
                        </span>
                    </Link>

                    <nav className="hidden md:flex items-center gap-1">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                    url === item.href
                                        ? 'bg-primary/10 text-primary'
                                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="items-center gap-2">
                        <Link
                            href="/login"
                            className="inline-flex items-center rounded-md border border-border bg-white px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
                        >
                            Admin Login
                        </Link>
                    </div>

                    <button
                        className="md:hidden p-2 rounded-md hover:bg-muted"
                        onClick={() => setMobileOpen(!mobileOpen)}
                    >
                        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>

                {mobileOpen && (
                    <nav className="md:hidden border-t bg-card px-4 pb-4 pt-2 space-y-1">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className={`block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                    url === item.href
                                        ? 'bg-primary/10 text-primary'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                        <Link
                            href="/login"
                            onClick={() => setMobileOpen(false)}
                            className="block px-3 py-2 rounded-md text-sm font-medium text-primary"
                        >
                            Admin Login
                        </Link>
                    </nav>
                )}
            </header>

            <main className="flex-1">{children}</main>

            {!noFooter && (
                <footer className="border-t bg-card py-8">
                    <div className="container flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                                <Map className="h-4 w-4 text-white" />
                            </div>
                            <span className="font-heading text-sm font-semibold">Muting Map Explorer</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            © 2026 WebGIS Aksesibilitas Fasilitas Umum — Kawasan Transmigrasi Muting
                        </p>
                    </div>
                </footer>
            )}
        </div>
    );
}
