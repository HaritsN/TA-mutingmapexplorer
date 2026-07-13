import { Head, useForm, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import Checkbox from '@/Components/Checkbox';
import { MapContainer, TileLayer, Polyline, Polygon, CircleMarker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const MUTING_CENTER: [number, number] = [-7.5, 140.5];

function VertexClickHandler({ onAdd, active }: { onAdd: (lat: number, lng: number) => void; active: boolean }) {
    useMapEvents({ click: (e) => { if (active) onAdd(e.latlng.lat, e.latlng.lng); } });
    return null;
}

function FitGeojson({ geojson }: { geojson: string }) {
    const map = useMap();
    useEffect(() => {
        if (!geojson) return;
        try {
            const bounds = L.geoJSON(JSON.parse(geojson)).getBounds();
            if (bounds.isValid()) map.fitBounds(bounds, { padding: [24, 24] });
        } catch {}
    }, []);
    return null;
}

interface IsochroneItem {
    id: number; poi_type: string; time_minutes: number;
    transportation_type: string; geojson_geometry: string;
    description: string | null; is_active: boolean;
}

function parseVertices(geojson: string): [number, number][] {
    try {
        const g = JSON.parse(geojson);
        if (g.type === 'Polygon' && Array.isArray(g.coordinates?.[0])) {
            return g.coordinates[0].slice(0, -1).map(([lng, lat]: number[]) => [lat, lng] as [number, number]);
        }
    } catch {}
    return [];
}

export default function IsochroneEdit({ isochrone }: { isochrone: IsochroneItem }) {
    const { data, setData, patch, processing, errors } = useForm({
        poi_type: isochrone.poi_type,
        time_minutes: String(isochrone.time_minutes),
        transportation_type: isochrone.transportation_type,
        geojson_geometry: isochrone.geojson_geometry,
        description: isochrone.description ?? '',
        is_active: isochrone.is_active,
    });

    const [vertices, setVertices] = useState<[number, number][]>(() => parseVertices(isochrone.geojson_geometry));
    const [done, setDone] = useState(() => parseVertices(isochrone.geojson_geometry).length >= 3);
    const [showRaw, setShowRaw] = useState(false);

    function addVertex(lat: number, lng: number) {
        setVertices(prev => [...prev, [lat, lng]]);
    }

    function finish() {
        if (vertices.length < 3) return;
        const ring = [...vertices.map(([lat, lng]) => [lng, lat]), [vertices[0][1], vertices[0][0]]];
        const geojson = JSON.stringify({ type: 'Polygon', coordinates: [ring] });
        setData('geojson_geometry', geojson);
        setDone(true);
    }

    function clear() {
        setVertices([]);
        setDone(false);
        setData('geojson_geometry', '');
    }

    const closedLine: [number, number][] = done && vertices.length >= 3
        ? [...vertices, vertices[0]]
        : vertices;

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Edit Isochrone</h2>}>
            <Head title="Edit Isochrone" />
            <div className="py-12">
                <div className="mx-auto max-w-5xl sm:px-6 lg:px-8">
                    <div className="bg-white shadow-sm sm:rounded-lg p-6">
                        <form onSubmit={(e) => { e.preventDefault(); patch(route('isochrone.update', isochrone.id)); }} className="space-y-6">

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <InputLabel htmlFor="poi_type" value="Tipe POI" />
                                    <select id="poi_type" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" value={data.poi_type} onChange={e => setData('poi_type', e.target.value)} required>
                                        <option value="">— pilih tipe —</option>
                                        {['sd','smp','sma','puskesmas','pustu','posyandu','pasar','kantor_kampung'].map(t => (
                                            <option key={t} value={t}>{t.replace(/_/g, ' ').toUpperCase()}</option>
                                        ))}
                                    </select>
                                    <InputError message={errors.poi_type} className="mt-2" />
                                </div>
                                <div>
                                    <InputLabel htmlFor="time_minutes" value="Waktu Tempuh (menit)" />
                                    <TextInput id="time_minutes" type="number" min="1" max="1440" className="mt-1 block w-full" value={data.time_minutes} onChange={e => setData('time_minutes', e.target.value)} required />
                                    <InputError message={errors.time_minutes} className="mt-2" />
                                </div>
                            </div>

                            <div>
                                <InputLabel value="Moda Transportasi" />
                                <div className="mt-2 flex gap-4">
                                    {['cycling','walking','driving'].map(m => (
                                        <label key={m} className="flex items-center gap-2 cursor-pointer text-sm">
                                            <input type="radio" name="transportation_type" value={m} checked={data.transportation_type === m} onChange={() => setData('transportation_type', m)} className="accent-primary" />
                                            {m.charAt(0).toUpperCase() + m.slice(1)}
                                        </label>
                                    ))}
                                </div>
                                <InputError message={errors.transportation_type} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="description" value="Deskripsi" />
                                <textarea id="description" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" value={data.description} onChange={e => setData('description', e.target.value)} rows={3} />
                                <InputError message={errors.description} className="mt-2" />
                            </div>

                            <div className="flex items-center gap-2">
                                <Checkbox id="is_active" checked={data.is_active} onChange={e => setData('is_active', e.target.checked)} />
                                <InputLabel htmlFor="is_active" value="Aktif" />
                            </div>

                            {/* Polygon digitizer */}
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <InputLabel value="Geometri Isochrone" />
                                    <div className="flex gap-2">
                                        {!done && vertices.length >= 3 && (
                                            <button type="button" onClick={finish} className="px-3 py-1 rounded text-xs font-semibold bg-primary text-white hover:bg-primary/90">
                                                ✓ Selesai
                                            </button>
                                        )}
                                        <button type="button" onClick={clear} className="px-3 py-1 rounded text-xs font-semibold bg-red-100 text-red-700 hover:bg-red-200">
                                            ✕ Gambar Ulang
                                        </button>
                                    </div>
                                </div>
                                <p className="text-xs text-muted-foreground mb-2">
                                    {done
                                        ? `✓ Polygon aktif (${vertices.length} titik) — klik "Gambar Ulang" untuk mengganti`
                                        : vertices.length === 0
                                            ? 'Klik peta untuk menambahkan titik sudut polygon baru.'
                                            : `${vertices.length} titik — tambah lebih banyak atau klik "Selesai"`}
                                </p>
                                <div className="rounded-lg overflow-hidden border border-gray-200" style={{ height: 400 }}>
                                    <MapContainer center={MUTING_CENTER} zoom={10} doubleClickZoom={false} style={{ height: '100%', width: '100%' }}>
                                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                                        <FitGeojson geojson={isochrone.geojson_geometry} />
                                        <VertexClickHandler onAdd={addVertex} active={!done} />
                                        {closedLine.length > 1 && (
                                            <Polyline positions={closedLine} pathOptions={{ color: 'hsl(38,92%,45%)', weight: 2, dashArray: done ? undefined : '6 4' }} />
                                        )}
                                        {done && vertices.length >= 3 && (
                                            <Polygon positions={vertices} pathOptions={{ color: 'hsl(38,92%,45%)', fillColor: 'hsl(38,92%,65%)', fillOpacity: 0.3, weight: 2 }} />
                                        )}
                                        {vertices.map(([lat, lng], i) => (
                                            <CircleMarker key={i} center={[lat, lng]} radius={5} pathOptions={{ color: 'hsl(38,92%,45%)', fillColor: '#fff', fillOpacity: 1, weight: 2 }} />
                                        ))}
                                    </MapContainer>
                                </div>

                                <button type="button" className="mt-2 text-xs text-muted-foreground hover:underline" onClick={() => setShowRaw(v => !v)}>
                                    {showRaw ? '▲ Sembunyikan' : '▼ Lihat'} GeoJSON mentah
                                </button>
                                {showRaw && (
                                    <textarea
                                        className="mt-2 block w-full rounded-md border-gray-300 font-mono text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        value={data.geojson_geometry}
                                        onChange={e => setData('geojson_geometry', e.target.value)}
                                        rows={6}
                                    />
                                )}
                                <InputError message={errors.geojson_geometry} className="mt-2" />
                            </div>

                            <div className="flex gap-4 pt-4 border-t">
                                <PrimaryButton type="submit" disabled={processing}>{processing ? 'Menyimpan…' : 'Simpan Perubahan'}</PrimaryButton>
                                <Link href={route('isochrone.show', isochrone.id)}><SecondaryButton type="button">Batal</SecondaryButton></Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
