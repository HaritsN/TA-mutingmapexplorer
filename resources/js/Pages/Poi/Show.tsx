import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';

interface PoiItem {
    id: number;
    name: string;
    type: string;
    kampung: string | null;
    latitude: number;
    longitude: number;
    description: string | null;
    address: string | null;
    contact: string | null;
    status: string;
    user: { id: number; name: string } | null;
    created_at: string;
}

export default function PoiShow({ poi }: { poi: PoiItem }) {
    function destroy() {
        if (confirm('Delete this POI?')) {
            router.delete(route('poi.destroy', poi.id));
        }
    }

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">{poi.name}</h2>}
        >
            <Head title={poi.name} />

            <div className="py-12">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            <div className="mb-6 flex items-center justify-between">
                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${poi.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                    {poi.status}
                                </span>
                                <div className="flex gap-2">
                                    <Link href={route('poi.edit', poi.id)}>
                                        <SecondaryButton>Edit</SecondaryButton>
                                    </Link>
                                    <DangerButton onClick={destroy}>Delete</DangerButton>
                                </div>
                            </div>

                            <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Type</dt>
                                    <dd className="mt-1 text-gray-900">{poi.type}</dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Kampung</dt>
                                    <dd className="mt-1 text-gray-900">{poi.kampung ?? '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Latitude</dt>
                                    <dd className="mt-1 text-gray-900">{poi.latitude}</dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Longitude</dt>
                                    <dd className="mt-1 text-gray-900">{poi.longitude}</dd>
                                </div>
                                {poi.address && (
                                    <div className="col-span-2">
                                        <dt className="text-sm font-medium text-gray-500">Address</dt>
                                        <dd className="mt-1 text-gray-900">{poi.address}</dd>
                                    </div>
                                )}
                                {poi.contact && (
                                    <div>
                                        <dt className="text-sm font-medium text-gray-500">Contact</dt>
                                        <dd className="mt-1 text-gray-900">{poi.contact}</dd>
                                    </div>
                                )}
                                {poi.user && (
                                    <div>
                                        <dt className="text-sm font-medium text-gray-500">Added by</dt>
                                        <dd className="mt-1 text-gray-900">{poi.user.name}</dd>
                                    </div>
                                )}
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Created</dt>
                                    <dd className="mt-1 text-gray-900">{poi.created_at}</dd>
                                </div>
                                {poi.description && (
                                    <div className="col-span-2">
                                        <dt className="text-sm font-medium text-gray-500">Description</dt>
                                        <dd className="mt-1 whitespace-pre-wrap text-gray-900">{poi.description}</dd>
                                    </div>
                                )}
                            </dl>

                            <div className="mt-6">
                                <Link href={route('poi.index')}>
                                    <SecondaryButton>Back to POIs</SecondaryButton>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
