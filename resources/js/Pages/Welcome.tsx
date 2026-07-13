import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Map, Compass, Building2, Clock, ArrowRight, MapPin, Users, GraduationCap, HeartPulse } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import heroImage from '@/assets/hero-map.jpg';

const features = [
    { icon: Map, title: 'Peta Interaktif', desc: 'Jelajahi distribusi fasilitas dan kampung secara interaktif.', href: '/map' },
    { icon: Compass, title: 'Peta Analisis', desc: 'Analisis aksesibilitas dengan buffer dan isochrone.', href: '/analysis' },
    { icon: Building2, title: 'Daftar Fasilitas', desc: 'Lihat data fasilitas pendidikan dan kesehatan.', href: '/villages' },
    { icon: Clock, title: 'Isochrone', desc: 'Visualisasi cakupan layanan berdasarkan waktu tempuh.', href: '/analysis' },
];

interface PageStats { kampung: number; pendidikan: number; kesehatan: number; total_kk: number; }

const fadeUp = (i: number) => ({
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true } as const,
    transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' as const },
});

function fmt(n: number) {
    return n.toLocaleString('id-ID');
}

export default function Welcome({ stats }: { stats: PageStats }) {
    const statCards = [
        { icon: MapPin,       value: fmt(stats.kampung),    label: 'Kampung' },
        { icon: GraduationCap,value: fmt(stats.pendidikan), label: 'Fasilitas Pendidikan' },
        { icon: HeartPulse,   value: fmt(stats.kesehatan),  label: 'Fasilitas Kesehatan' },
        { icon: Users,        value: fmt(stats.total_kk), label: 'Kepala Keluarga' },
    ];
    return (
        <PublicLayout>
            <Head title="Beranda" />

            {/* Hero */}
            <section className="relative overflow-hidden">
                <div className="absolute inset-0">
                    <img src={heroImage} alt="Aerial view of Muting" className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/60 to-foreground/30" />
                </div>
                <div className="container relative z-10 py-24 md:py-36">
                    <motion.div initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-2xl">
                        <span className="inline-block rounded-full bg-white/20 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-sm mb-6">
                            WebGIS Kawasan Transmigrasi
                        </span>
                        <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                            Aksesibilitas Fasilitas Umum{' '}
                            <span style={{ color: 'hsl(38, 92%, 55%)' }}>Muting</span>
                        </h1>
                        <p className="text-white/80 text-lg md:text-xl mb-8 leading-relaxed">
                            Sistem informasi geografis untuk visualisasi dan analisis aksesibilitas fasilitas
                            pendidikan dan kesehatan di kawasan transmigrasi Muting, Kabupaten Merauke.
                        </p>
                        <div className="flex flex-wrap gap-3">
                            <Link href="/map" className="inline-flex items-center rounded-lg hero-gradient px-6 py-3 text-sm font-semibold text-white shadow hover:opacity-90 transition">
                                <Compass className="mr-2 h-5 w-5" />
                                Mulai Eksplorasi
                            </Link>
                            <Link href="/about" className="inline-flex items-center rounded-lg border border-white/30 bg-transparent px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition">
                                Pelajari Lebih Lanjut
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Stats */}
            <section className="relative -mt-12 z-20 container">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {statCards.map((stat, i) => (
                        <motion.div key={stat.label} {...fadeUp(i)} className="bg-card rounded-xl p-5 card-elevated text-center">
                            <stat.icon className="h-6 w-6 text-primary mx-auto mb-2" />
                            <p className="font-heading text-2xl font-bold text-foreground">{stat.value}</p>
                            <p className="text-sm text-muted-foreground">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section className="container py-20">
                <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-12">
                    <h2 className="font-heading text-3xl font-bold mb-3">Fitur Utama</h2>
                    <p className="text-muted-foreground max-w-xl mx-auto">
                        Alat analisis spasial untuk memahami aksesibilitas fasilitas umum di kawasan transmigrasi.
                    </p>
                </motion.div>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {features.map((f, i) => (
                        <motion.div key={f.title} {...fadeUp(i)}>
                            <Link href={f.href} className="block bg-card rounded-xl p-6 card-elevated group h-full">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4 group-hover:bg-primary/20 transition-colors">
                                    <f.icon className="h-6 w-6 text-primary" />
                                </div>
                                <h3 className="font-heading text-lg font-semibold mb-2">{f.title}</h3>
                                <p className="text-sm text-muted-foreground">{f.desc}</p>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="hero-gradient py-16">
                <div className="container text-center">
                    <h2 className="font-heading text-3xl font-bold text-white mb-4">Siap Menjelajahi Peta?</h2>
                    <p className="text-white/80 mb-8 max-w-lg mx-auto">
                        Buka peta interaktif untuk melihat distribusi fasilitas dan analisis aksesibilitas secara langsung.
                    </p>
                    <Link href="/map" className="inline-flex items-center rounded-lg bg-white px-6 py-3 text-sm font-semibold text-primary shadow hover:bg-gray-50 transition">
                        <Map className="mr-2 h-5 w-5" />
                        Buka Peta Interaktif
                    </Link>
                </div>
            </section>
        </PublicLayout>
    );
}
