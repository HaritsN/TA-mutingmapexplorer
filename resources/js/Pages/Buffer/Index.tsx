import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/Card';
import { MapPin, Trash2, Edit2, Eye } from 'lucide-react';

interface BufferZone {
    id: number;
    name: string;
    poi_type: string;
    radius_meter: number;
    description: string | null;
    is_active: boolean;
    color: string | null;
}

interface PaginatedBuffer {
    data: BufferZone[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

export default function BufferIndex({ buffers }: { buffers: PaginatedBuffer }) {
    function destroy(id: number) {
        if (confirm('Delete this buffer zone?')) {
            router.delete(route('buffer.destroy', id));
        }
    }

    const radiusToKm = (meter: number) => (meter / 1000).toFixed(2);

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Buffer Zone Management</h2>}
        >
            <Head title="Buffer Zone Management" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold mb-2">Buffer Zone Management</h1>
                        <p className="text-muted-foreground mb-6">Kelola zona buffer untuk analisis aksesibilitas.</p>
                        <Link href={route('buffer.create')}>
                            <PrimaryButton>Create Buffer Zone</PrimaryButton>
                        </Link>
                    </div>

                    {/* Grid View */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                        {buffers.data.map((buffer) => (
                            <Card key={buffer.id} className="hover:shadow-lg transition-shadow">
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <div 
                                                className="h-8 w-8 rounded-full border-2"
                                                style={{ 
                                                    backgroundColor: buffer.color || 'hsl(215,16%,47%)',
                                                    borderColor: buffer.color || 'hsl(215,16%,47%)'
                                                }}
                                            />
                                            <div>
                                                <CardTitle className="text-lg">{buffer.name}</CardTitle>
                                                <p className="text-xs text-muted-foreground">{buffer.poi_type}</p>
                                            </div>
                                        </div>
                                        <span className={`text-xs font-semibold px-2 py-1 rounded ${buffer.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                            {buffer.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">Radius</span>
                                            <span className="font-semibold">{radiusToKm(buffer.radius_meter)} km</span>
                                        </div>
                                        {buffer.description && (
                                            <p className="text-sm text-muted-foreground">{buffer.description}</p>
                                        )}
                                    </div>
                                    <div className="flex gap-2 pt-3 border-t">
                                        <Link href={route('buffer.show', buffer.id)} className="flex-1">
                                            <SecondaryButton className="w-full text-xs">
                                                <Eye className="h-3 w-3 mr-1" />
                                                View
                                            </SecondaryButton>
                                        </Link>
                                        <Link href={route('buffer.edit', buffer.id)} className="flex-1">
                                            <SecondaryButton className="w-full text-xs">
                                                <Edit2 className="h-3 w-3 mr-1" />
                                                Edit
                                            </SecondaryButton>
                                        </Link>
                                        <button 
                                            onClick={() => destroy(buffer.id)}
                                            className="flex-1"
                                        >
                                            <DangerButton className="w-full text-xs">
                                                <Trash2 className="h-3 w-3 mr-1" />
                                                Delete
                                            </DangerButton>
                                        </button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {buffers.data.length === 0 && (
                        <Card className="p-12 text-center">
                            <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                            <p className="text-muted-foreground mb-6">No buffer zones yet. Create one to get started.</p>
                            <Link href={route('buffer.create')}>
                                <PrimaryButton>Create First Buffer Zone</PrimaryButton>
                            </Link>
                        </Card>
                    )}

                    {/* Pagination */}
                    {(buffers.prev_page_url || buffers.next_page_url) && (
                        <div className="mt-6 flex items-center justify-between">
                            {buffers.prev_page_url && (
                                <Link href={buffers.prev_page_url}>
                                    <SecondaryButton>Previous</SecondaryButton>
                                </Link>
                            )}
                            <span className="text-sm text-muted-foreground">
                                Page {buffers.current_page} of {buffers.last_page}
                            </span>
                            {buffers.next_page_url && (
                                <Link href={buffers.next_page_url}>
                                    <SecondaryButton>Next</SecondaryButton>
                                </Link>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
