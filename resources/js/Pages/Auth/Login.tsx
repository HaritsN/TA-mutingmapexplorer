import { Head, Link, useForm } from '@inertiajs/react';
import { Map, Eye, EyeOff } from 'lucide-react';
import { FormEventHandler, useState } from 'react';
import InputError from '@/Components/InputError';
import loginBg from '@/assets/login-bg.jpg';

export default function Login({ status, canResetPassword }: { status?: string; canResetPassword: boolean }) {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), { onFinish: () => reset('password') });
    };

    return (
        <div className="min-h-screen flex bg-background">
            <Head title="Login Admin" />

            {/* Left: image */}
            <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center">
                <img src={loginBg} alt="GIS Map Background" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 hero-gradient opacity-80" />
                <div className="relative z-10 text-center px-12">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm mx-auto mb-6">
                        <Map className="h-8 w-8 text-white" />
                    </div>
                    <h2 className="font-heading text-3xl font-bold text-white mb-4">Muting Map Explorer</h2>
                    <p className="text-white/80 max-w-sm mx-auto">
                        Sistem Informasi Geografis untuk Analisis Aksesibilitas Fasilitas Umum di Kawasan Transmigrasi Muting.
                    </p>
                </div>
            </div>

            {/* Right: form */}
            <div className="flex-1 flex items-center justify-center p-8 bg-background">
                <div className="w-full max-w-sm">
                    <div className="flex items-center gap-2 mb-8 lg:hidden">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                            <Map className="h-5 w-5 text-white" />
                        </div>
                        <span className="font-heading text-lg font-bold">Muting Map Explorer</span>
                    </div>

                    <h1 className="font-heading text-2xl font-bold mb-1">Login Admin</h1>
                    <p className="text-sm text-muted-foreground mb-8">Masuk untuk mengelola data WebGIS.</p>

                    {status && <div className="mb-4 rounded-md bg-green-50 p-3 text-sm font-medium text-green-700">{status}</div>}

                    <form onSubmit={submit} className="space-y-5">
                        <div className="space-y-1.5">
                            <label htmlFor="email" className="block text-sm font-medium text-foreground">Email</label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                autoComplete="username"
                                placeholder="admin@example.com"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                autoFocus
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="password" className="block text-sm font-medium text-foreground">Password</label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="w-full rounded-md border border-border bg-white px-3 py-2 pr-10 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                />
                                <button
                                    type="button"
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                            <InputError message={errors.password} />
                        </div>

                        <div className="flex items-center gap-2">
                            <input
                                id="remember"
                                type="checkbox"
                                className="rounded border-gray-300 text-primary focus:ring-ring"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked as false)}
                            />
                            <label htmlFor="remember" className="text-sm font-normal cursor-pointer text-foreground">Ingat saya</label>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full hero-gradient rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow hover:opacity-90 transition disabled:opacity-60"
                        >
                            {processing ? 'Masuk...' : 'Masuk'}
                        </button>
                    </form>

                    <div className="mt-6 flex items-center justify-between text-xs text-muted-foreground">
                        <Link href="/" className="text-primary hover:underline">← Kembali ke Beranda</Link>
                        {canResetPassword && (
                            <Link href={route('password.request')} className="text-primary hover:underline">Lupa password?</Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
