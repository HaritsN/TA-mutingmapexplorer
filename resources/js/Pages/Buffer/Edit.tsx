import { Head, Link, useForm, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/Card';

interface BufferZone {
    id: number;
    name: string;
    poi_type: string;
    radius_meter: number;
    description: string | null;
    is_active: boolean;
    color: string | null;
}

interface FormData {
    name: string;
    poi_type: string;
    radius_meter: number | '';
    description: string;
    is_active: boolean;
    color: string;
}

export default function BufferEdit({ buffer }: { buffer: BufferZone }) {
    const { data, setData, post, processing, errors } = useForm<FormData>({
        name: buffer.name,
        poi_type: buffer.poi_type,
        radius_meter: buffer.radius_meter,
        description: buffer.description || '',
        is_active: buffer.is_active,
        color: buffer.color || '#FFD700',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('buffer.update', buffer.id), {
            method: 'patch',
        });
    };

    const destroy = () => {
        if (confirm('Are you sure you want to delete this buffer zone?')) {
            router.delete(route('buffer.destroy', buffer.id));
        }
    };

    const poiTypes = ['sd', 'smp', 'sma', 'puskesmas', 'pustu', 'posyandu', 'pasar', 'kantor_kampung'];
    const radiusOptions = [3000, 6000, 9000];

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Edit Buffer Zone</h2>}
        >
            <Head title="Edit Buffer Zone" />

            <div className="py-12">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Edit Buffer Zone: {buffer.name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-6">
                                <div>
                                    <InputLabel htmlFor="name">Zone Name</InputLabel>
                                    <TextInput
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="e.g., School 1km Buffer"
                                        className="mt-1 w-full"
                                    />
                                    <InputError message={errors.name} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="poi_type">POI Type</InputLabel>
                                    <select
                                        id="poi_type"
                                        value={data.poi_type}
                                        onChange={(e) => setData('poi_type', e.target.value)}
                                        className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                                    >
                                        {poiTypes.map((type) => (
                                            <option key={type} value={type}>
                                                {type.toUpperCase()}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.poi_type} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel>Radius</InputLabel>
                                    <div className="mt-3 space-y-3">
                                        {radiusOptions.map((radius) => (
                                            <div key={radius} className="flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    id={`radius_${radius}`}
                                                    name="radius_meter"
                                                    value={radius}
                                                    checked={data.radius_meter === radius}
                                                    onChange={() => setData('radius_meter', radius)}
                                                    className="rounded"
                                                />
                                                <label htmlFor={`radius_${radius}`} className="font-medium cursor-pointer">
                                                    {(radius / 1000).toFixed(0)} km ({radius.toLocaleString()} meters)
                                                </label>
                                            </div>
                                        ))}
                                    </div>
                                    <InputError message={errors.radius_meter} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="color">Zone Color</InputLabel>
                                    <input
                                        type="color"
                                        id="color"
                                        value={data.color}
                                        onChange={(e) => setData('color', e.target.value)}
                                        className="mt-1 h-10 w-20 rounded cursor-pointer border border-gray-300"
                                    />
                                    <p className="mt-2 text-sm text-muted-foreground">Current: {data.color}</p>
                                </div>

                                <div>
                                    <InputLabel htmlFor="description">Description</InputLabel>
                                    <textarea
                                        id="description"
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        placeholder="Optional description..."
                                        rows={4}
                                        className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                                    />
                                    <InputError message={errors.description} className="mt-2" />
                                </div>

                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        id="is_active"
                                        checked={data.is_active}
                                        onChange={(e) => setData('is_active', e.target.checked)}
                                        className="rounded"
                                    />
                                    <InputLabel htmlFor="is_active">Active</InputLabel>
                                </div>

                                <div className="flex gap-3 pt-6">
                                    <PrimaryButton disabled={processing}>
                                        {processing ? 'Saving...' : 'Save Changes'}
                                    </PrimaryButton>
                                    <Link href={route('buffer.index')}>
                                        <SecondaryButton>Cancel</SecondaryButton>
                                    </Link>
                                    <DangerButton onClick={destroy}>Delete</DangerButton>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
