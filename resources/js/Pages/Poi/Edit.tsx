import { Head, useForm, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const POI_TYPES = ['sd','smp','sma','puskesmas','pustu','posyandu','pasar','kantor_kampung'];

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
    useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
    return null;
}

interface PoiItem {
    id: number; name: string; type: string; kampung: string | null;
    latitude: number; longitude: number;
    description: string | null; address: string | null; contact: string | null; status: string;
}

export default function PoiEdit({ poi }: { poi: PoiItem }) {
    const { data, setData, patch, processing, errors } = useForm({
        name: poi.name, type: poi.type, kampung: poi.kampung ?? '',
        latitude: String(poi.latitude), longitude: String(poi.longitude),
        description: poi.description ?? '', address: poi.address ?? '',
        contact: poi.contact ?? '', status: poi.status,
    });

    const hasMarker = isFinite(parseFloat(data.latitude)) && isFinite(parseFloat(data.longitude));
    const initCenter: [number, number] = [poi.latitude, poi.longitude];

    function pick(lat: number, lng: number) {
        setData((prev) => ({ ...prev, latitude: lat.toFixed(6), longitude: lng.toFixed(6) }));
    }

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Edit POI</h2>}>
            <Head title="Edit POI" />
            <div className="py-12">
                <div className="mx-auto max-w-5xl sm:px-6 lg:px-8">
                    <div className="bg-white shadow-sm sm:rounded-lg p-6">
                        <form onSubmit={(e) => { e.preventDefault(); patch(route('poi.update', poi.id)); }} className="space-y-6">

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <InputLabel htmlFor="name" value="Nama" />
                                    <TextInput id="name" className="mt-1 block w-full" value={data.name} onChange={e => setData('name', e.target.value)} required />
                                    <InputError message={errors.name} className="mt-2" />
                                </div>
                                <div>
                                    <InputLabel htmlFor="type" value="Tipe" />
                                    <select id="type" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" value={data.type} onChange={e => setData('type', e.target.value)} required>
                                        <option value="">— pilih tipe —</option>
                                        {POI_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ').toUpperCase()}</option>)}
                                    </select>
                                    <InputError message={errors.type} className="mt-2" />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <InputLabel htmlFor="kampung" value="Kampung" />
                                    <TextInput id="kampung" className="mt-1 block w-full" value={data.kampung} onChange={e => setData('kampung', e.target.value)} />
                                    <InputError message={errors.kampung} className="mt-2" />
                                </div>
                                <div>
                                    <InputLabel htmlFor="address" value="Alamat" />
                                    <TextInput id="address" className="mt-1 block w-full" value={data.address} onChange={e => setData('address', e.target.value)} />
                                    <InputError message={errors.address} className="mt-2" />
                                </div>
                                <div>
                                    <InputLabel htmlFor="contact" value="Kontak" />
                                    <TextInput id="contact" className="mt-1 block w-full" value={data.contact} onChange={e => setData('contact', e.target.value)} />
                                    <InputError message={errors.contact} className="mt-2" />
                                </div>
                            </div>

                            <div>
                                <InputLabel htmlFor="description" value="Deskripsi" />
                                <textarea id="description" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" value={data.description} onChange={e => setData('description', e.target.value)} rows={3} />
                                <InputError message={errors.description} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel value="Status" />
                                <select className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" value={data.status} onChange={e => setData('status', e.target.value)}>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>

                            {/* Geometry */}
                            <div>
                                <InputLabel value="Lokasi" />
                                <p className="text-xs text-muted-foreground mt-0.5 mb-2">Klik peta untuk memindahkan titik. Marker dapat digeser langsung.</p>
                                <div className="rounded-lg overflow-hidden border border-gray-200" style={{ height: 360 }}>
                                    <MapContainer center={initCenter} zoom={14} style={{ height: '100%', width: '100%' }}>
                                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                                        <ClickHandler onPick={pick} />
                                        {hasMarker && (
                                            <Marker
                                                position={[parseFloat(data.latitude), parseFloat(data.longitude)]}
                                                draggable
                                                eventHandlers={{ dragend: (e) => { const ll = (e.target as L.Marker).getLatLng(); pick(ll.lat, ll.lng); } }}
                                            />
                                        )}
                                    </MapContainer>
                                </div>
                                <div className="grid grid-cols-2 gap-3 mt-3">
                                    <div>
                                        <InputLabel htmlFor="latitude" value="Latitude" />
                                        <TextInput id="latitude" type="number" step="any" className="mt-1 block w-full font-mono text-sm" value={data.latitude} onChange={e => setData('latitude', e.target.value)} required />
                                        <InputError message={errors.latitude} className="mt-2" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="longitude" value="Longitude" />
                                        <TextInput id="longitude" type="number" step="any" className="mt-1 block w-full font-mono text-sm" value={data.longitude} onChange={e => setData('longitude', e.target.value)} required />
                                        <InputError message={errors.longitude} className="mt-2" />
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4 border-t">
                                <PrimaryButton type="submit" disabled={processing}>{processing ? 'Menyimpan…' : 'Simpan Perubahan'}</PrimaryButton>
                                <Link href={route('poi.show', poi.id)}><SecondaryButton type="button">Batal</SecondaryButton></Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
