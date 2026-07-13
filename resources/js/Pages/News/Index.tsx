import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';

interface NewsItem {
    id: number;
    title: string;
    slug: string;
    content: string;
    category: string | null;
    image_url: string | null;
    views: number;
    is_published: boolean;
    published_at: string | null;
    user: { id: number; name: string } | null;
}

interface PaginatedNews {
    data: NewsItem[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

export default function NewsIndex({ news }: { news: PaginatedNews }) {
    function destroy(id: number) {
        if (confirm('Delete this article?')) {
            router.delete(route('news.destroy', id));
        }
    }

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">News Management</h2>}
        >
            <Head title="News Management" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="mb-6 flex items-center justify-between">
                        <span className="text-gray-600">{news.data.length} articles</span>
                        <Link href={route('news.create')}>
                            <PrimaryButton>Create News</PrimaryButton>
                        </Link>
                    </div>

                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Title</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Category</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Views</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Published</th>
                                    <th className="px-6 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {news.data.map((article) => (
                                    <tr key={article.id}>
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-900">{article.title}</div>
                                            <div className="text-sm text-gray-500">{article.content}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{article.category ?? '—'}</td>
                                        <td className="px-6 py-4">
                                            <span className={`rounded-full px-2 py-1 text-xs font-semibold ${article.is_published ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                                {article.is_published ? 'Published' : 'Draft'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{article.views}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{article.published_at ?? '—'}</td>
                                        <td className="px-6 py-4 text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2">
                                                <Link href={route('news.show', article.id)}>
                                                    <SecondaryButton>View</SecondaryButton>
                                                </Link>
                                                <Link href={route('news.edit', article.id)}>
                                                    <SecondaryButton>Edit</SecondaryButton>
                                                </Link>
                                                <DangerButton onClick={() => destroy(article.id)}>Delete</DangerButton>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {news.data.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No news articles yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {(news.prev_page_url || news.next_page_url) && (
                        <div className="mt-4 flex justify-between">
                            {news.prev_page_url ? (
                                <Link href={news.prev_page_url}><SecondaryButton>Previous</SecondaryButton></Link>
                            ) : <span />}
                            {news.next_page_url && (
                                <Link href={news.next_page_url}><SecondaryButton>Next</SecondaryButton></Link>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
