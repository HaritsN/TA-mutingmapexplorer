import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';

interface NewsItem {
    id: number;
    title: string;
    content: string;
    slug: string;
    category: string | null;
    image_url: string | null;
    views: number;
    is_published: boolean;
    published_at: string | null;
    user: { id: number; name: string } | null;
}

export default function NewsShow({ news }: { news: NewsItem }) {
    function destroy() {
        if (confirm('Delete this article?')) {
            router.delete(route('news.destroy', news.id));
        }
    }

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">{news.title}</h2>}
        >
            <Head title={news.title} />

            <div className="py-12">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            <div className="mb-6 flex items-center justify-between">
                                <div className="flex gap-2">
                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${news.is_published ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                        {news.is_published ? 'Published' : 'Draft'}
                                    </span>
                                    {news.category && (
                                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">{news.category}</span>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <Link href={route('news.edit', news.id)}>
                                        <SecondaryButton>Edit</SecondaryButton>
                                    </Link>
                                    <DangerButton onClick={destroy}>Delete</DangerButton>
                                </div>
                            </div>

                            {news.image_url && (
                                <img src={news.image_url} alt={news.title} className="mb-6 h-64 w-full rounded-lg object-cover" />
                            )}

                            <div className="mb-4 text-sm text-gray-500">
                                {news.user && <span>By {news.user.name}</span>}
                                {news.published_at && <span className="ml-4">Published: {news.published_at}</span>}
                                <span className="ml-4">{news.views} views</span>
                            </div>

                            <div className="prose max-w-none whitespace-pre-wrap text-gray-900">{news.content}</div>

                            <div className="mt-6">
                                <Link href={route('news.index')}>
                                    <SecondaryButton>Back to News</SecondaryButton>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
