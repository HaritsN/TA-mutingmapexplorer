import { Head, useForm, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import Checkbox from '@/Components/Checkbox';

export default function NewsCreate() {
    const { data, setData, post, processing, errors } = useForm({
        title: '',
        content: '',
        category: '',
        image_url: '',
        is_published: false,
        published_at: '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post(route('news.store'));
    }

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Create News Article</h2>}
        >
            <Head title="Create News" />

            <div className="py-12">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            <form onSubmit={submit} className="space-y-6">
                                <div>
                                    <InputLabel htmlFor="title" value="Title" />
                                    <TextInput
                                        id="title"
                                        type="text"
                                        className="mt-1 block w-full"
                                        value={data.title}
                                        onChange={(e) => setData('title', e.target.value)}
                                        required
                                    />
                                    <InputError message={errors.title} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="content" value="Content" />
                                    <textarea
                                        id="content"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        value={data.content}
                                        onChange={(e) => setData('content', e.target.value)}
                                        rows={8}
                                        required
                                    />
                                    <InputError message={errors.content} className="mt-2" />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <InputLabel htmlFor="category" value="Category" />
                                        <TextInput
                                            id="category"
                                            type="text"
                                            className="mt-1 block w-full"
                                            value={data.category}
                                            onChange={(e) => setData('category', e.target.value)}
                                        />
                                        <InputError message={errors.category} className="mt-2" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="image_url" value="Image URL" />
                                        <TextInput
                                            id="image_url"
                                            type="url"
                                            className="mt-1 block w-full"
                                            value={data.image_url}
                                            onChange={(e) => setData('image_url', e.target.value)}
                                        />
                                        <InputError message={errors.image_url} className="mt-2" />
                                    </div>
                                </div>

                                <div>
                                    <InputLabel htmlFor="published_at" value="Publish Date" />
                                    <TextInput
                                        id="published_at"
                                        type="datetime-local"
                                        className="mt-1 block w-full"
                                        value={data.published_at}
                                        onChange={(e) => setData('published_at', e.target.value)}
                                    />
                                    <InputError message={errors.published_at} className="mt-2" />
                                </div>

                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="is_published"
                                        checked={data.is_published}
                                        onChange={(e) => setData('is_published', e.target.checked)}
                                    />
                                    <InputLabel htmlFor="is_published" value="Publish this article" />
                                </div>

                                <div className="flex gap-4">
                                    <PrimaryButton type="submit" disabled={processing}>
                                        Create News
                                    </PrimaryButton>
                                    <Link href={route('news.index')}>
                                        <SecondaryButton type="button">Cancel</SecondaryButton>
                                    </Link>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
