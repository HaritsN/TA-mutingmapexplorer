import { Head, usePage, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import { JSX } from 'react';

export default function Import() {
    const { props } = usePage();
    const form = useForm({ file: null as File | null });

    function submit(e: any) {
        e.preventDefault();
        form.post(route('village.import.store'));
    }

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Import GeoJSON Kampung</h2>}>
            <Head title="Import Kampung GeoJSON" />

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <div className="bg-white shadow-sm sm:rounded-lg p-6">
                        <form onSubmit={submit} encType="multipart/form-data">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">GeoJSON File</label>
                                    <input
                                        type="file"
                                        accept=".geojson,application/geo+json,application/json"
                                        onChange={(e) => form.setData('file', e.target.files ? e.target.files[0] : null)}
                                        className="mt-1 block w-full"
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <PrimaryButton type="submit" disabled={form.processing}>Import</PrimaryButton>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
