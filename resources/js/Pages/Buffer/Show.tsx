import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/Card';
import PrimaryButton from '@/Components/PrimaryButton';
import { Edit2, MapPin, Ruler, Palette } from 'lucide-react';

interface BufferZone {
    id: number;
    name: string;
    poi_type: string;
    radius_meter: number;
    description: string | null;
    is_active: boolean;
    color: string | null;
}

export default function BufferShow({ buffer }: { buffer: BufferZone }) {
    const radiusKm = (buffer.radius_meter / 1000).toFixed(2);

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Buffer Zone Details</h2>}
        >
            <Head title={buffer.name} />

            <div className="py-12">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div 
                                        className="h-12 w-12 rounded-full border-2"
                                        style={{ 
                                            backgroundColor: buffer.color || 'hsl(215,16%,47%)',
                                            borderColor: buffer.color || 'hsl(215,16%,47%)'
                                        }}
                                    />
                                    <div>
                                        <CardTitle className="text-2xl">{buffer.name}</CardTitle>
                                        <p className="text-sm text-muted-foreground">
                                            {buffer.is_active ? '🟢 Active' : '🔴 Inactive'}
                                        </p>
                                    </div>
                                </div>
                                <Link href={route('buffer.edit', buffer.id)}>
                                    <PrimaryButton>
                                        <Edit2 className="h-4 w-4 mr-2" />
                                        Edit
                                    </PrimaryButton>
                                </Link>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-8">
                            {/* Basic Information */}
                            <div className="space-y-4">
                                <h3 className="font-semibold text-lg">Information</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-muted rounded-lg">
                                        <div className="flex items-center gap-2 mb-2">
                                            <MapPin className="h-4 w-4 text-primary" />
                                            <p className="text-sm text-muted-foreground">POI Type</p>
                                        </div>
                                        <p className="font-semibold text-lg">{buffer.poi_type.toUpperCase()}</p>
                                    </div>
                                    <div className="p-4 bg-muted rounded-lg">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Ruler className="h-4 w-4 text-primary" />
                                            <p className="text-sm text-muted-foreground">Radius</p>
                                        </div>
                                        <p className="font-semibold text-lg">{radiusKm} km</p>
                                        <p className="text-xs text-muted-foreground">{buffer.radius_meter} meters</p>
                                    </div>
                                    <div className="p-4 bg-muted rounded-lg col-span-2">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Palette className="h-4 w-4 text-primary" />
                                            <p className="text-sm text-muted-foreground">Color</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div 
                                                className="h-10 w-10 rounded border-2"
                                                style={{ 
                                                    backgroundColor: buffer.color || 'hsl(215,16%,47%)',
                                                    borderColor: buffer.color || 'hsl(215,16%,47%)'
                                                }}
                                            />
                                            <p className="font-semibold">{buffer.color || 'Default'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            {buffer.description && (
                                <div className="space-y-2">
                                    <h3 className="font-semibold text-lg">Description</h3>
                                    <p className="text-foreground whitespace-pre-wrap">{buffer.description}</p>
                                </div>
                            )}

                            {/* Status */}
                            <div className="space-y-2">
                                <h3 className="font-semibold text-lg">Status</h3>
                                <div className="p-4 bg-muted rounded-lg">
                                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${buffer.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                        <span className={`h-2 w-2 rounded-full ${buffer.is_active ? 'bg-green-600' : 'bg-gray-600'}`} />
                                        <span className="font-semibold">{buffer.is_active ? 'Active' : 'Inactive'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3 pt-6 border-t">
                                <Link href={route('buffer.edit', buffer.id)}>
                                    <SecondaryButton>Edit Buffer</SecondaryButton>
                                </Link>
                                <Link href={route('buffer.index')}>
                                    <SecondaryButton>Back to List</SecondaryButton>
                                </Link>
                                <Link href={route('buffer.destroy', buffer.id)} method="delete" as="button">
                                    <DangerButton>Delete Buffer</DangerButton>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
