import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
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
}

interface PaginatedPoi {
    data: PoiItem[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

export default function PoiIndex({ pois }: { pois: PaginatedPoi }) {
    function destroy(id: number) {
        if (confirm('Delete this POI?')) {
            router.delete(route('poi.destroy', id));
        }
    }

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">POI Management</h2>}
        >
            <Head title="POI Management" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="mb-6 flex items-center justify-between">
                        <span className="text-gray-600">{pois.data.length} locations</span>
                        <Link href={route('poi.create')}>
                            <PrimaryButton>Add POI</PrimaryButton>
                        </Link>
                    </div>

                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Kampung</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Coordinates</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                                    <th className="px-6 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {pois.data.map((poi) => (
                                    <tr key={poi.id}>
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-900">{poi.name}</div>
                                            {poi.address && <div className="text-sm text-gray-500">{poi.address}</div>}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{poi.type}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{poi.kampung ?? '—'}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {poi.latitude.toFixed(6)}, {poi.longitude.toFixed(6)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`rounded-full px-2 py-1 text-xs font-semibold ${poi.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                                {poi.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2">
                                                <Link href={route('poi.show', poi.id)}>
                                                    <SecondaryButton>View</SecondaryButton>
                                                </Link>
                                                <Link href={route('poi.edit', poi.id)}>
                                                    <SecondaryButton>Edit</SecondaryButton>
                                                </Link>
                                                <DangerButton onClick={() => destroy(poi.id)}>Delete</DangerButton>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {pois.data.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No POIs yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {(pois.prev_page_url || pois.next_page_url) && (
                        <div className="mt-4 flex justify-between">
                            {pois.prev_page_url ? (
                                <Link href={pois.prev_page_url}><SecondaryButton>Previous</SecondaryButton></Link>
                            ) : <span />}
                            {pois.next_page_url && (
                                <Link href={pois.next_page_url}><SecondaryButton>Next</SecondaryButton></Link>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
