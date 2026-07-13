import { useState, useMemo, useEffect, useCallback } from 'react';
import { router } from '@inertiajs/react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Plus, Pencil, Trash2, LayoutList, Map as MapIcon, X, PencilRuler, Upload } from 'lucide-react';
import GeometryEditor from '@/Components/Dashboard/GeometryEditor';
import { KEC_COLOR } from '@/Components/DashboardMap';

export interface VillageItem {
    id: number; nama_upt: string; nama_kampung: string; kecamatan: string;
    tahun_penempatan: number; jumlah_awal_kk: number; geometry: string | null;
}

const KECAMATAN = ['Ulilin', 'Elikobel', 'Muting'];

const EMPTY_FORM = {
    nama_upt: '', nama_kampung: '', kecamatan: 'Ulilin',
    tahun_penempatan: '1990', jumlah_awal_kk: '300',
    geometry: '',
};

/* Filter the static boundary GeoJSON to only show the selected kecamatan */
function FilteredBoundaryLayer({ kecFilter, onFeatureClick, selectedId, villages }: {
    kecFilter: string;
    onFeatureClick: (v: VillageItem | null) => void;
    selectedId: number | null;
    villages: VillageItem[];
}) {
    const [fullGeo, setFullGeo] = useState<any>(null);
    const map = useMap();

    useEffect(() => {
        fetch('/data/batas_admin/kampung_eks_trans.geojson').then(r => r.json()).then(setFullGeo).catch(() => {});
    }, []);

    const filtered = useMemo(() => {
        if (!fullGeo) return null;
        const features = kecFilter === 'all'
            ? fullGeo.features
            : fullGeo.features.filter((f: any) => {
                const kec = String(f?.properties?.nmkec ?? '').toLowerCase();
                return kec.includes(kecFilter.toLowerCase()) ||
                       kecFilter.toLowerCase().includes(kec.replace('eligobel','elikobel'));
              });
        return { ...fullGeo, features };
    }, [fullGeo, kecFilter]);

    useEffect(() => {
        if (!filtered || !filtered.features?.length) return;
        const layer = L.geoJSON(filtered as any);
        const bounds = layer.getBounds();
        if (bounds.isValid()) map.fitBounds(bounds, { padding: [30, 30] });
    }, [filtered, map]);

    if (!filtered) return null;

    const style = (f: any) => {
        const kec = String(f?.properties?.nmkec ?? '').toLowerCase().replace('eligobel','elikobel');
        const fill = Object.entries(KEC_COLOR).find(([k]) => kec.includes(k))?.[1] ?? '#94a3b8';
        return { color: fill, fillColor: fill, weight: 1.5, opacity: 0.9, fillOpacity: 0.2 };
    };

    const onEach = (f: any, layer: any) => {
        const p = f.properties ?? {};
        layer.bindTooltip(p.nmdesa ?? '', { permanent: false, direction: 'center', className: 'text-xs' });
        layer.on('click', () => {
            const nmdesa = String(p.nmdesa ?? '').toLowerCase();
            const match = villages.find(v =>
                v.nama_kampung.toLowerCase() === nmdesa ||
                v.nama_upt.toLowerCase() === nmdesa ||
                nmdesa.includes(v.nama_kampung.toLowerCase().replace(' ',''))
            );
            onFeatureClick(match ?? null);
        });
    };

    return <GeoJSON key={`${kecFilter}-${filtered.features?.length}`} data={filtered} style={style} onEachFeature={onEach} />;
}

export default function KampungTab({ villages }: { villages: VillageItem[] }) {
    const [view,      setView]      = useState<'table' | 'map'>('table');
    const [kecFilter, setKecFilter] = useState<string>('all');
    const [modal,     setModal]     = useState<'create' | 'edit' | null>(null);
    const [form,      setForm]      = useState({ ...EMPTY_FORM });
    const [editId,    setEditId]    = useState<number | null>(null);
    const [selected,  setSelected]  = useState<VillageItem | null>(null);
    const [geoEdit,   setGeoEdit]   = useState(false);
    const [search,    setSearch]    = useState('');
    const [geoInput,  setGeoInput]  = useState<'none' | 'paste' | 'digitize'>('none');
    const [geoJson,   setGeoJson]   = useState('');
    const [geoError,  setGeoError]  = useState('');

    const filtered = useMemo(() => {
        let list = kecFilter === 'all' ? villages : villages.filter(v => v.kecamatan === kecFilter);
        if (search) list = list.filter(v =>
            v.nama_upt.toLowerCase().includes(search.toLowerCase()) ||
            v.nama_kampung.toLowerCase().includes(search.toLowerCase())
        );
        return list;
    }, [villages, kecFilter, search]);

    function openCreate() {
        setForm({ ...EMPTY_FORM, kecamatan: kecFilter === 'all' ? 'Ulilin' : kecFilter });
        setGeoInput('none'); setGeoJson(''); setGeoError('');
        setEditId(null); setModal('create');
    }
    function openEdit(v: VillageItem) {
        setForm({ nama_upt: v.nama_upt, nama_kampung: v.nama_kampung, kecamatan: v.kecamatan,
                  tahun_penempatan: String(v.tahun_penempatan), jumlah_awal_kk: String(v.jumlah_awal_kk), geometry: v.geometry ?? '' });
        setGeoInput('none'); setGeoJson(v.geometry ?? ''); setGeoError('');
        setEditId(v.id); setModal('edit');
    }
    function closeModal() { setModal(null); setEditId(null); setGeoInput('none'); setGeoJson(''); setGeoError(''); }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        let finalGeometry = form.geometry || null;

        if (geoInput === 'paste' && geoJson.trim()) {
            try {
                const parsed = JSON.parse(geoJson.trim());
                const geom = parsed.type === 'Feature' ? parsed.geometry : parsed;
                if (!geom?.type) throw new Error('Format tidak valid');
                finalGeometry = JSON.stringify(geom);
                setGeoError('');
            } catch (err: any) {
                setGeoError('GeoJSON tidak valid: ' + (err.message ?? ''));
                return;
            }
        }

        const data = {
            nama_upt:         form.nama_upt,
            nama_kampung:     form.nama_kampung,
            kecamatan:        form.kecamatan,
            tahun_penempatan: parseInt(form.tahun_penempatan),
            jumlah_awal_kk:   parseInt(form.jumlah_awal_kk),
            geometry:         finalGeometry,
        };

        if (modal === 'create') {
            router.post(route('village.store'), data, { preserveState: true, preserveScroll: true, onSuccess: closeModal });
        } else if (modal === 'edit' && editId) {
            router.put(route('village.update', editId), data, { preserveState: true, preserveScroll: true, onSuccess: closeModal });
        }
    }

    function handleDelete(id: number) {
        if (!confirm('Hapus data kampung ini?')) return;
        router.delete(route('village.destroy', id), { preserveState: true, preserveScroll: true });
    }

    function handleSaveGeometry(geojson: string) {
        if (!selected) return;
        router.put(route('village.update', selected.id), {
            nama_upt: selected.nama_upt, nama_kampung: selected.nama_kampung,
            kecamatan: selected.kecamatan, tahun_penempatan: selected.tahun_penempatan,
            jumlah_awal_kk: selected.jumlah_awal_kk, geometry: geojson,
        }, { preserveState: true, preserveScroll: true, onSuccess: () => setGeoEdit(false) });
    }

    /* When user chooses to digitize geometry while creating */
    const [digitizeMode, setDigitizeMode] = useState(false);
    function handleDigitizeSave(geojson: string) {
        setForm(prev => ({ ...prev, geometry: geojson }));
        setGeoJson(geojson);
        setGeoInput('paste');
        setDigitizeMode(false);
    }

    const f = (field: keyof typeof form) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
            setForm(prev => ({ ...prev, [field]: e.target.value }));

    const handleSelectVillage = useCallback((v: VillageItem | null) => setSelected(v), []);

    return (
        <div className="h-full flex flex-col">
            {/* Toolbar */}
            <div className="shrink-0 px-4 py-3 border-b border-border bg-card flex flex-wrap items-center gap-3">
                <div className="flex rounded-md border border-border overflow-hidden text-xs font-medium">
                    {(['all', ...KECAMATAN] as string[]).map(k => (
                        <button key={k} onClick={() => setKecFilter(k)}
                            className={`px-3 py-1.5 transition-colors ${kecFilter===k ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-muted'}`}>
                            {k === 'all' ? 'Semua' : k}
                        </button>
                    ))}
                </div>
                <input value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Cari UPT / kampung…"
                    className="border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-44" />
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
            <div className="flex-1 overflow-hidden flex">
                {view === 'table' ? (
                    <div className="flex-1 overflow-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-muted/50 sticky top-0">
                                <tr>{['#','UPT','Kampung','Kecamatan','Tahun','KK','Geometri','Aksi'].map(h =>
                                    <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                                )}</tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filtered.map((v, i) => (
                                    <tr key={v.id} className="hover:bg-muted/30">
                                        <td className="px-3 py-2 text-xs text-muted-foreground">{i+1}</td>
                                        <td className="px-3 py-2 font-medium">{v.nama_upt}</td>
                                        <td className="px-3 py-2">{v.nama_kampung}</td>
                                        <td className="px-3 py-2">
                                            <span className="px-2 py-0.5 rounded-full text-xs font-medium text-white"
                                                style={{ background: Object.entries(KEC_COLOR).find(([k]) => v.kecamatan.toLowerCase().includes(k))?.[1] ?? '#64748b' }}>
                                                {v.kecamatan}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2 text-muted-foreground">{v.tahun_penempatan}</td>
                                        <td className="px-3 py-2 text-muted-foreground">{v.jumlah_awal_kk}</td>
                                        <td className="px-3 py-2">
                                            <span className={`px-1.5 py-0.5 rounded text-xs ${v.geometry ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                                                {v.geometry ? '✓ Ada' : 'Kosong'}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2">
                                            <div className="flex gap-1">
                                                <button onClick={() => openEdit(v)} className="flex items-center gap-1 px-2 py-1 rounded text-xs border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                                                    <Pencil className="h-3 w-3" />Edit Data
                                                </button>
                                                <button onClick={() => { setSelected(v); setGeoEdit(true); }} className="flex items-center gap-1 px-2 py-1 rounded text-xs border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Edit geometri">
                                                    <PencilRuler className="h-3 w-3" />Geometri
                                                </button>
                                                <button onClick={() => handleDelete(v.id)} className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filtered.length === 0 && <tr><td colSpan={8} className="px-3 py-8 text-center text-muted-foreground">Tidak ada data.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="flex-1 flex overflow-hidden">
                        <div className="flex-1 relative">
                            <MapContainer center={[-7.45, 140.72]} zoom={10} style={{ height: '100%', width: '100%', minHeight: 400 }}>
                                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                                <FilteredBoundaryLayer
                                    kecFilter={kecFilter}
                                    onFeatureClick={handleSelectVillage}
                                    selectedId={selected?.id ?? null}
                                    villages={villages}
                                />
                            </MapContainer>

                            {/* Map legend */}
                            <div className="absolute bottom-3 left-3 z-[1000] bg-white/95 rounded-lg shadow-md p-2 border border-border">
                                <p className="font-semibold text-[10px] uppercase tracking-wide text-muted-foreground mb-1.5">Batas Distrik</p>
                                {[['Ulilin','hsl(152,55%,38%)'],['Elikobel','hsl(210,55%,38%)'],['Muting','hsl(272,45%,42%)']].map(([label,color]) => (
                                    <div key={label} className="flex items-center gap-1.5 mb-1">
                                        <span className="inline-block h-3 w-5 rounded-sm border shrink-0" style={{ background: color, opacity: 0.35, borderColor: color }}></span>
                                        <span className="text-[10px] text-gray-700">{label}</span>
                                    </div>
                                ))}
                                <p className="text-[9px] text-muted-foreground mt-1">Klik batas kampung untuk detail</p>
                            </div>
                        </div>

                        {/* Selected kampung panel */}
                        {selected && (
                            <div className="w-64 shrink-0 border-l border-border bg-card overflow-y-auto p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-semibold text-sm">{selected.nama_upt}</h3>
                                    <button onClick={() => setSelected(null)}><X className="h-4 w-4" /></button>
                                </div>
                                <div className="space-y-1.5 text-sm mb-4">
                                    <p><span className="text-muted-foreground text-xs">Kampung:</span> {selected.nama_kampung}</p>
                                    <p><span className="text-muted-foreground text-xs">Kecamatan:</span> {selected.kecamatan}</p>
                                    <p><span className="text-muted-foreground text-xs">Tahun:</span> {selected.tahun_penempatan}</p>
                                    <p><span className="text-muted-foreground text-xs">KK Awal:</span> {selected.jumlah_awal_kk}</p>
                                    <p><span className="text-muted-foreground text-xs">Geometri:</span>{' '}
                                        <span className={selected.geometry ? 'text-green-600' : 'text-muted-foreground'}>
                                            {selected.geometry ? '✓ Tersimpan' : 'Belum ada'}
                                        </span>
                                    </p>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <button onClick={() => openEdit(selected)} className="flex items-center justify-center gap-1.5 px-3 py-2 text-sm rounded-md border border-border hover:bg-muted transition-colors">
                                        <Pencil className="h-3.5 w-3.5" />Edit Data
                                    </button>
                                    <button onClick={() => setGeoEdit(true)} className="flex items-center justify-center gap-1.5 px-3 py-2 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                                        <PencilRuler className="h-3.5 w-3.5" />Edit Geometri
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Full-screen Geometry Editor */}
            {geoEdit && selected && (
                <GeometryEditor
                    kampungName={`${selected.nama_upt} — ${selected.nama_kampung}`}
                    initialGeometry={selected.geometry}
                    onSave={handleSaveGeometry}
                    onCancel={() => setGeoEdit(false)}
                />
            )}

            {/* Full-screen Digitize when creating */}
            {digitizeMode && (
                <GeometryEditor
                    kampungName={`Digitasi batas kampung baru — ${form.nama_upt || '(belum diberi nama)'}`}
                    initialGeometry={null}
                    onSave={handleDigitizeSave}
                    onCancel={() => setDigitizeMode(false)}
                />
            )}

            {/* Create/Edit Modal */}
            {modal && (
                <div className="fixed inset-0 z-[1500] flex items-center justify-center bg-black/40">
                    <div className="bg-card rounded-xl shadow-xl w-full max-w-lg mx-4 overflow-hidden">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                            <h3 className="font-semibold">{modal === 'create' ? 'Tambah Kampung' : 'Edit Data Kampung'}</h3>
                            <button onClick={closeModal}><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-5 space-y-3 max-h-[80vh] overflow-y-auto">
                            {([
                                ['nama_upt',         'Kode UPT *',              'text'],
                                ['nama_kampung',     'Nama Kampung *',           'text'],
                                ['tahun_penempatan', 'Tahun Penempatan *',       'number'],
                                ['jumlah_awal_kk',   'Jumlah Awal KK *',        'number'],
                            ] as const).map(([fld, lbl, typ]) => (
                                <div key={fld}>
                                    <label className="text-xs font-medium text-muted-foreground">{lbl}</label>
                                    <input type={typ} value={form[fld]} onChange={f(fld)} required
                                        className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                                </div>
                            ))}
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">Kecamatan *</label>
                                <select value={form.kecamatan} onChange={f('kecamatan')} required
                                    className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                                    {KECAMATAN.map(k => <option key={k} value={k}>{k}</option>)}
                                </select>
                            </div>

                            {/* Geometry section */}
                            <div className="pt-1">
                                <label className="text-xs font-medium text-muted-foreground">Geometri Batas Kampung</label>
                                <div className="mt-2 flex gap-2">
                                    <button type="button"
                                        onClick={() => setGeoInput(geoInput === 'paste' ? 'none' : 'paste')}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border transition-colors ${geoInput==='paste' ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-muted'}`}>
                                        <Upload className="h-3.5 w-3.5" />Tempel GeoJSON
                                    </button>
                                    <button type="button"
                                        onClick={() => setDigitizeMode(true)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border border-border hover:bg-muted transition-colors">
                                        <PencilRuler className="h-3.5 w-3.5" />Digitasi di Peta
                                    </button>
                                </div>

                                {geoInput === 'paste' && (
                                    <div className="mt-2">
                                        <textarea
                                            value={geoJson}
                                            onChange={e => setGeoJson(e.target.value)}
                                            rows={5}
                                            placeholder='Tempel GeoJSON Polygon atau Feature di sini…&#10;{"type":"Polygon","coordinates":[[[...]]]}'
                                            className="w-full rounded-md border border-border px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-ring resize-y"
                                        />
                                        {geoError && <p className="text-xs text-destructive mt-1">{geoError}</p>}
                                        {geoJson && !geoError && (
                                            <p className="text-xs text-green-600 mt-1">✓ GeoJSON siap disimpan</p>
                                        )}
                                    </div>
                                )}

                                {form.geometry && geoInput === 'none' && (
                                    <p className="mt-1.5 text-xs text-green-600">✓ Geometri sudah tersimpan dari sebelumnya</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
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
