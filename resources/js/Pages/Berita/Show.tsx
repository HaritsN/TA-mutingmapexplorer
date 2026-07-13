import { Head, Link } from '@inertiajs/react';
import { Calendar, Eye, ArrowLeft, Tag } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

interface NewsItem {
    id: number;
    title: string;
    slug: string;
    content: string;
    category: string | null;
    image_url: string | null;
    views: number;
    published_at: string | null;
}

export default function BeritaShow({ news }: { news: NewsItem }) {
    return (
        <PublicLayout>
            <Head title={news.title} />
            <div className="container py-10 max-w-3xl">
                <Link
                    href="/berita"
                    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" /> Kembali ke Berita
                </Link>

                {news.category && (
                    <div className="flex items-center gap-2 mb-3">
                        <Tag className="h-3.5 w-3.5 text-primary" />
                        <span className="text-xs font-semibold text-primary">{news.category}</span>
                    </div>
                )}

                <h1 className="font-heading text-2xl md:text-3xl font-bold leading-tight mb-4">{news.title}</h1>

                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-6">
                    {news.published_at && (
                        <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />{news.published_at}
                        </span>
                    )}
                    <span className="flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" />{news.views} kali dilihat
                    </span>
                </div>

                {news.image_url && (
                    <img
                        src={news.image_url}
                        alt={news.title}
                        className="w-full h-64 object-cover rounded-xl mb-6"
                    />
                )}

                <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap leading-relaxed">
                    {news.content}
                </div>
            </div>
        </PublicLayout>
    );
}
