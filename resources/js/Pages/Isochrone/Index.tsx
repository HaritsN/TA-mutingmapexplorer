import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';

interface IsochroneItem {
    id: number;
    poi_type: string;
    time_minutes: number;
    transportation_type: string;
    description: string | null;
    is_active: boolean;
    user: { id: number; name: string } | null;
}

interface PaginatedIsochrone {
    data: IsochroneItem[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

export default function IsochroneIndex({ isochrones }: { isochrones: PaginatedIsochrone }) {
    function destroy(id: number) {
        if (confirm('Delete this isochrone?')) {
            router.delete(route('isochrone.destroy', id));
        }
    }

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Isochrone Management</h2>}
        >
            <Head title="Isochrone Management" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="mb-6 flex items-center justify-between">
                        <span className="text-gray-600">{isochrones.data.length} isochrones</span>
                        <Link href={route('isochrone.create')}>
                            <PrimaryButton>Add Isochrone</PrimaryButton>
                        </Link>
                    </div>

                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">POI Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Time (min)</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Transport</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Description</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                                    <th className="px-6 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {isochrones.data.map((iso) => (
                                    <tr key={iso.id}>
                                        <td className="px-6 py-4 font-medium text-gray-900">{iso.poi_type}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{iso.time_minutes}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500 capitalize">{iso.transportation_type}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{iso.description ?? '—'}</td>
                                        <td className="px-6 py-4">
                                            <span className={`rounded-full px-2 py-1 text-xs font-semibold ${iso.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                                {iso.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2">
                                                <Link href={route('isochrone.show', iso.id)}>
                                                    <SecondaryButton>View</SecondaryButton>
                                                </Link>
                                                <Link href={route('isochrone.edit', iso.id)}>
                                                    <SecondaryButton>Edit</SecondaryButton>
                                                </Link>
                                                <DangerButton onClick={() => destroy(iso.id)}>Delete</DangerButton>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {isochrones.data.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No isochrones yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {(isochrones.prev_page_url || isochrones.next_page_url) && (
                        <div className="mt-4 flex justify-between">
                            {isochrones.prev_page_url ? (
                                <Link href={isochrones.prev_page_url}><SecondaryButton>Previous</SecondaryButton></Link>
                            ) : <span />}
                            {isochrones.next_page_url && (
                                <Link href={isochrones.next_page_url}><SecondaryButton>Next</SecondaryButton></Link>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
