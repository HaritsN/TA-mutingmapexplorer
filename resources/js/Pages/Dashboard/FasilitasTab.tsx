import { useState, useMemo, useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';
import { MapContainer, TileLayer, Marker, Popup, GeoJSON, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Plus, Pencil, Trash2, LayoutList, Map as MapIcon, X } from 'lucide-react';
import { SYMBOL_MAP, makePoiIcon, KEC_COLOR, POI_SOURCES } from '@/Components/DashboardMap';
import proj4 from 'proj4';

proj4.defs('EPSG:32754', '+proj=utm +zone=54 +south +datum=WGS84 +units=m +no_defs');

proj4.defs('EPSG:32754', '+proj=utm +zone=54 +south +datum=WGS84 +units=m +no_defs');

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const TYPES = POI_SOURCES as string[];
const TYPE_LABEL: Record<string, string> = Object.fromEntries(Object.entries(SYMBOL_MAP).map(([k, v]) => [k, v.label]));
const TYPE_COLOR: Record<string, string> = Object.fromEntries(Object.entries(SYMBOL_MAP).map(([k, v]) => [k, v.color]));

export interface PoiItem {
    id: number; name: string; type: string; kampung: string | null;
    latitude: number; longitude: number; description: string | null;
    address: string | null; contact: string | null; status: string;
}

const EMPTY_FORM = { name: '', type: 'kantor_kampung', kampung: '', latitude: '-7.45', longitude: '140.72', description: '', address: '', contact: '', status: 'active' };

/* Draggable marker inside the minimap that updates lat/lng in the form */
function DraggableMarker({ lat, lng, onMove }: { lat: number; lng: number; onMove: (lat: number, lng: number) => void }) {
    const markerRef = useRef<L.Marker>(null);
    useMapEvents({});

    return (
        <Marker
            draggable
            position={[lat, lng]}
            ref={markerRef}
            eventHandlers={{
                dragend: () => {
                    const pos = markerRef.current?.getLatLng();
                    if (pos) onMove(pos.lat, pos.lng);
                },
            }}
        />
    );
}

/* Map layer that loads kampung boundaries from static file */
function KampungLayer() {
    const [geo, setGeo] = useState<any>(null);
    useEffect(() => {
        fetch('/data/batas_admin/kampung_eks_trans.geojson').then(r => r.json()).then(setGeo).catch(() => {});
    }, []);
    if (!geo) return null;
    const style = (f: any) => {
        const kec = String(f?.properties?.nmkec ?? '').toLowerCase();
        const fill = KEC_COLOR[kec] ?? '#64748b';
        return { color: fill, fillColor: fill, weight: 1, opacity: 0.6, fillOpacity: 0.15 };
    };
    return <GeoJSON key="k" data={geo} style={style} />;
}

export default function FasilitasTab({ pois }: { pois: PoiItem[] }) {
    const [view,   setView]   = useState<'table' | 'map'>('table');
    const [group,  setGroup]  = useState<'all' | 'kantor' | 'pendidikan' | 'kesehatan'>('all');
    const [modal,  setModal]  = useState<'create' | 'edit' | null>(null);
    const [form,   setForm]   = useState({ ...EMPTY_FORM });
    const [editId, setEditId] = useState<number | null>(null);
    const [search, setSearch] = useState('');

    const filtered = useMemo(() => {
        let list = pois;
        if (group === 'kantor')     list = list.filter(p => ['kantor_distrik','kantor_kampung'].includes(p.type));
        if (group === 'pendidikan') list = list.filter(p => ['sd','smp','sma'].includes(p.type));
        if (group === 'kesehatan')  list = list.filter(p => ['posyandu','puskesmas','pustu'].includes(p.type));
        if (search) list = list.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || (p.kampung ?? '').toLowerCase().includes(search.toLowerCase()));
        return list;
    }, [pois, group, search]);

    function openCreate() { setForm({ ...EMPTY_FORM }); setEditId(null); setModal('create'); }
    function openEdit(p: PoiItem) {
        setForm({ name: p.name, type: p.type, kampung: p.kampung ?? '', latitude: String(p.latitude), longitude: String(p.longitude), description: p.description ?? '', address: p.address ?? '', contact: p.contact ?? '', status: p.status });
        setEditId(p.id); setModal('edit');
    }
    function closeModal() { setModal(null); setEditId(null); }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const data = { ...form, latitude: parseFloat(form.latitude), longitude: parseFloat(form.longitude) };
        if (modal === 'create') {
            router.post(route('poi.store'), data, { preserveState: true, preserveScroll: true, onSuccess: closeModal });
        } else if (modal === 'edit' && editId) {
            router.put(route('poi.update', editId), data, { preserveState: true, preserveScroll: true, onSuccess: closeModal });
        }
    }

    function handleDelete(id: number) {
        if (!confirm('Hapus data POI ini?')) return;
        router.delete(route('poi.destroy', id), { preserveState: true, preserveScroll: true });
    }

    const f = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
        setForm(prev => ({ ...prev, [field]: e.target.value }));

    const modalLat  = parseFloat(form.latitude)  || -7.45;
    const modalLng  = parseFloat(form.longitude) || 140.72;
    const validCoord = isFinite(modalLat) && isFinite(modalLng);

    return (
        <div className="h-full flex flex-col">
            {/* Toolbar */}
            <div className="shrink-0 px-4 py-3 border-b border-border bg-card flex flex-wrap items-center gap-3">
                <div className="flex rounded-md border border-border overflow-hidden text-xs font-medium">
                    {([['all','Semua'],['kantor','Kantor'],['pendidikan','Pendidikan'],['kesehatan','Kesehatan']] as const).map(([v,l]) => (
                        <button key={v} onClick={() => setGroup(v)} className={`px-3 py-1.5 transition-colors ${group===v ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-muted'}`}>{l}</button>
                    ))}
                </div>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama / kampung…" className="border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-48" />
                <div className="ml-auto flex items-center gap-2">
                    <div className="flex rounded-md border border-border overflow-hidden text-xs font-medium">
                        <button onClick={() => setView('table')} className={`flex items-center gap-1 px-2.5 py-1.5 transition-colors ${view==='table' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-muted'}`}><LayoutList className="h-3.5 w-3.5" />Tabel</button>
                        <button onClick={() => setView('map')}   className={`flex items-center gap-1 px-2.5 py-1.5 transition-colors ${view==='map'   ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-muted'}`}><MapIcon className="h-3.5 w-3.5" />Peta</button>
                    </div>
                    <button onClick={openCreate} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90">
                        <Plus className="h-3.5 w-3.5" />Tambah
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto">
                {view === 'table' ? (
                    <table className="min-w-full text-sm">
                        <thead className="bg-muted/50 sticky top-0">
                            <tr>{['#','Nama','Tipe','Kampung','Lat','Lng','Status','Aksi'].map(h => <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>)}</tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filtered.map((p, i) => (
                                <tr key={p.id} className="hover:bg-muted/30">
                                    <td className="px-3 py-2 text-muted-foreground text-xs">{i+1}</td>
                                    <td className="px-3 py-2 font-medium">{p.name}</td>
                                    <td className="px-3 py-2">
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium text-white" style={{ background: TYPE_COLOR[p.type] ?? '#64748b' }}>
                                            <span>{SYMBOL_MAP[p.type]?.icon}</span>{TYPE_LABEL[p.type] ?? p.type}
                                        </span>
                                    </td>
                                    <td className="px-3 py-2 text-muted-foreground">{p.kampung ?? '—'}</td>
                                    <td className="px-3 py-2 text-muted-foreground text-xs">{p.latitude.toFixed(4)}</td>
                                    <td className="px-3 py-2 text-muted-foreground text-xs">{p.longitude.toFixed(4)}</td>
                                    <td className="px-3 py-2"><span className={`px-1.5 py-0.5 rounded text-xs ${p.status==='active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>{p.status}</span></td>
                                    <td className="px-3 py-2">
                                        <div className="flex gap-1">
                                            <button onClick={() => openEdit(p)} className="flex items-center gap-1 px-2 py-1 rounded text-xs border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                                                <Pencil className="h-3 w-3" />Edit Data
                                            </button>
                                            <button onClick={() => handleDelete(p.id)} className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && <tr><td colSpan={8} className="px-3 py-8 text-center text-muted-foreground">Tidak ada data.</td></tr>}
                        </tbody>
                    </table>
                ) : (
                    <div className="relative h-full">
                        <MapContainer center={[-7.45, 140.72]} zoom={10} style={{ height: '100%', width: '100%', minHeight: 400 }}>
                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                            <KampungLayer />
                            {filtered.map(p => (
                                <Marker key={p.id} position={[p.latitude, p.longitude]} icon={makePoiIcon(p.type)}>
                                    <Popup>
                                        <p className="font-semibold text-sm mb-1">{p.name}</p>
                                        <p className="text-xs text-gray-500 mb-2">{TYPE_LABEL[p.type]} · {p.kampung ?? '—'}</p>
                                        <div className="flex gap-2">
                                            <button onClick={() => openEdit(p)} className="text-xs text-blue-600 hover:underline">Edit Data</button>
                                            <button onClick={() => handleDelete(p.id)} className="text-xs text-red-600 hover:underline">Hapus</button>
                                        </div>
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>

                        {/* Map legend */}
                        <div className="absolute bottom-3 left-3 z-[1000] bg-white/95 rounded-lg shadow-md p-2 text-xs space-y-1 border border-border" style={{ maxHeight: 220, overflowY: 'auto' }}>
                            <p className="font-semibold text-[10px] uppercase tracking-wide text-muted-foreground mb-1">Legenda</p>
                            {Object.entries(SYMBOL_MAP).map(([type, s]) => (
                                <div key={type} className="flex items-center gap-1.5">
                                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[9px] shrink-0" style={{ background: s.color }}>{s.icon}</span>
                                    <span className="text-[10px] text-gray-700">{s.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            {modal && (
                <div className="fixed inset-0 z-[1500] flex items-center justify-center bg-black/40">
                    <div className="bg-card rounded-xl shadow-xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col" style={{ maxHeight: '90vh' }}>
                        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
                            <h3 className="font-semibold">{modal === 'create' ? 'Tambah POI' : 'Edit Data POI'}</h3>
                            <button onClick={closeModal}><X className="h-4 w-4" /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
                            <div className="grid grid-cols-2 gap-0 divide-x divide-border">
                                {/* Left: form fields */}
                                <div className="p-5 space-y-3">
                                    <div>
                                        <label className="text-xs font-medium text-muted-foreground">Nama *</label>
                                        <input value={form.name} onChange={f('name')} required className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-muted-foreground">Tipe *</label>
                                        <select value={form.type} onChange={f('type')} className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                                            {TYPES.map(t => <option key={t} value={t}>{SYMBOL_MAP[t]?.icon} {TYPE_LABEL[t] ?? t}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-muted-foreground">Kampung</label>
                                        <input value={form.kampung} onChange={f('kampung')} className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="text-xs font-medium text-muted-foreground">Latitude *</label>
                                            <input type="number" step="any" value={form.latitude} onChange={f('latitude')} required className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-muted-foreground">Longitude *</label>
                                            <input type="number" step="any" value={form.longitude} onChange={f('longitude')} required className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-muted-foreground">Status</label>
                                        <select value={form.status} onChange={f('status')} className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                                            <option value="active">Aktif</option>
                                            <option value="inactive">Tidak Aktif</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-muted-foreground">Alamat</label>
                                        <input value={form.address} onChange={f('address')} className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-muted-foreground">Kontak</label>
                                        <input value={form.contact} onChange={f('contact')} className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-muted-foreground">Deskripsi</label>
                                        <textarea value={form.description} onChange={f('description')} rows={2} className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
                                    </div>
                                </div>

                                {/* Right: minimap */}
                                <div className="p-5 flex flex-col">
                                    <label className="text-xs font-medium text-muted-foreground mb-2">Lokasi di Peta</label>
                                    <p className="text-xs text-muted-foreground mb-2">Geser marker untuk mengatur posisi.</p>
                                    <div className="flex-1 rounded-lg overflow-hidden border border-border" style={{ minHeight: 240 }}>
                                        {validCoord && (
                                            <MapContainer
                                                key={`${editId}-${form.type}`}
                                                center={[modalLat, modalLng]}
                                                zoom={13}
                                                style={{ height: '100%', width: '100%', minHeight: 240 }}
                                                scrollWheelZoom
                                            >
                                                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                                                <DraggableMarker
                                                    lat={modalLat}
                                                    lng={modalLng}
                                                    onMove={(lat, lng) => setForm(prev => ({ ...prev, latitude: lat.toFixed(7), longitude: lng.toFixed(7) }))}
                                                />
                                            </MapContainer>
                                        )}
                                    </div>
                                    <p className="text-[10px] text-muted-foreground mt-2 text-center">{form.latitude}, {form.longitude}</p>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 px-5 py-4 border-t border-border shrink-0">
                                <button type="button" onClick={closeModal} className="px-4 py-2 text-sm rounded-md border border-border hover:bg-muted">Batal</button>
                                <button type="submit" className="px-4 py-2 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
