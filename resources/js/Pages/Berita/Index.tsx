import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Calendar, ArrowRight, Tag } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

interface Article {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    category: string | null;
    image_url: string | null;
    published_at: string | null;
}

const fadeUp = (i: number) => ({
    initial: { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true } as const,
    transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' as const },
});

export default function BeritaIndex({ articles }: { articles: Article[] }) {
    const featured = articles[0] ?? null;
    const rest = articles.slice(1);

    return (
        <PublicLayout>
            <Head title="Berita" />
            <div className="container py-10">
                <h1 className="font-heading text-2xl font-bold mb-2">Berita</h1>
                <p className="text-sm text-muted-foreground mb-8">
                    Informasi terbaru seputar kawasan transmigrasi dan pembangunan fasilitas.
                </p>

                {featured && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-card card-elevated overflow-hidden mb-8">
                        <Link href={route('berita.show', featured.slug)}>
                            <div className="hero-gradient p-8 md:p-12">
                                {featured.category && (
                                    <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white mb-4">
                                        {featured.category}
                                    </span>
                                )}
                                <h2 className="font-heading text-2xl md:text-3xl font-bold text-white mb-3">{featured.title}</h2>
                                <p className="text-white/80 mb-4 max-w-xl">{featured.excerpt}</p>
                                <div className="flex items-center gap-4">
                                    {featured.published_at && (
                                        <span className="text-xs text-white/60 flex items-center gap-1">
                                            <Calendar className="h-3.5 w-3.5" />{featured.published_at}
                                        </span>
                                    )}
                                    <span className="text-xs text-white/80 font-semibold flex items-center gap-1 hover:underline">
                                        Baca selengkapnya <ArrowRight className="h-3 w-3" />
                                    </span>
                                </div>
                            </div>
                        </Link>
                    </motion.div>
                )}

                {rest.length > 0 && (
                    <div className="grid md:grid-cols-3 gap-6">
                        {rest.map((article, i) => (
                            <motion.div key={article.id} {...fadeUp(i)} className="rounded-xl bg-card card-elevated p-6 flex flex-col">
                                <div className="flex items-center gap-2 mb-3">
                                    <Tag className="h-3.5 w-3.5 text-primary" />
                                    <span className="text-xs font-semibold text-primary">{article.category ?? 'Umum'}</span>
                                </div>
                                <h3 className="font-heading font-semibold mb-2">{article.title}</h3>
                                <p className="text-sm text-muted-foreground flex-1">{article.excerpt}</p>
                                <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                                    {article.published_at && (
                                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                                            <Calendar className="h-3 w-3" />{article.published_at}
                                        </span>
                                    )}
                                    <Link
                                        href={route('berita.show', article.slug)}
                                        className="text-xs text-primary font-semibold hover:underline flex items-center gap-1 ml-auto"
                                    >
                                        Baca <ArrowRight className="h-3 w-3" />
                                    </Link>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}

                {articles.length === 0 && (
                    <p className="text-center text-muted-foreground py-16">Belum ada berita yang dipublikasikan.</p>
                )}
            </div>
        </PublicLayout>
    );
}
