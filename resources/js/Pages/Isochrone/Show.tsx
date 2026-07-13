import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';

interface IsochroneItem {
    id: number;
    poi_type: string;
    time_minutes: number;
    transportation_type: string;
    geojson_geometry: string;
    description: string | null;
    is_active: boolean;
    user: { id: number; name: string } | null;
    created_at: string;
}

export default function IsochroneShow({ isochrone }: { isochrone: IsochroneItem }) {
    function destroy() {
        if (confirm('Delete this isochrone?')) {
            router.delete(route('isochrone.destroy', isochrone.id));
        }
    }

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Isochrone: {isochrone.poi_type}</h2>}
        >
            <Head title={`Isochrone – ${isochrone.poi_type}`} />

            <div className="py-12">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            <div className="mb-6 flex items-center justify-between">
                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${isochrone.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                    {isochrone.is_active ? 'Active' : 'Inactive'}
                                </span>
                                <div className="flex gap-2">
                                    <Link href={route('isochrone.edit', isochrone.id)}>
                                        <SecondaryButton>Edit</SecondaryButton>
                                    </Link>
                                    <DangerButton onClick={destroy}>Delete</DangerButton>
                                </div>
                            </div>

                            <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">POI Type</dt>
                                    <dd className="mt-1 text-gray-900">{isochrone.poi_type}</dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Time</dt>
                                    <dd className="mt-1 text-gray-900">{isochrone.time_minutes} minutes</dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Transportation</dt>
                                    <dd className="mt-1 capitalize text-gray-900">{isochrone.transportation_type}</dd>
                                </div>
                                {isochrone.user && (
                                    <div>
                                        <dt className="text-sm font-medium text-gray-500">Added by</dt>
                                        <dd className="mt-1 text-gray-900">{isochrone.user.name}</dd>
                                    </div>
                                )}
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Created</dt>
                                    <dd className="mt-1 text-gray-900">{isochrone.created_at}</dd>
                                </div>
                                {isochrone.description && (
                                    <div className="col-span-2">
                                        <dt className="text-sm font-medium text-gray-500">Description</dt>
                                        <dd className="mt-1 text-gray-900">{isochrone.description}</dd>
                                    </div>
                                )}
                                <div className="col-span-2">
                                    <dt className="text-sm font-medium text-gray-500">GeoJSON Geometry</dt>
                                    <dd className="mt-1">
                                        <pre className="max-h-64 overflow-auto rounded-md bg-gray-50 p-4 font-mono text-xs text-gray-800">
                                            {isochrone.geojson_geometry}
                                        </pre>
                                    </dd>
                                </div>
                            </dl>

                            <div className="mt-6">
                                <Link href={route('isochrone.index')}>
                                    <SecondaryButton>Back to Isochrones</SecondaryButton>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
