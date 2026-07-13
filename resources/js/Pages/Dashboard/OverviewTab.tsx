import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie } from 'recharts';
import { Newspaper, Building2, GraduationCap, HeartPulse, Home, ExternalLink } from 'lucide-react';
import DashboardMap from '@/Components/DashboardMap';

interface NewsStats  { total: number; published: number; draft: number; }
interface PoiStats   { total: number; kantor: number; pendidikan: number; sd: number; smp: number; sma: number; kesehatan: number; posyandu: number; puskesmas: number; pustu: number; }

const POI_KEYS = [
    { key: 'kantor',    label: 'Kantor Kampung', color: 'hsl(216,70%,50%)' },
    { key: 'pasar',     label: 'Pasar',          color: 'hsl(27,92%,52%)'  },
    { key: 'posyandu',  label: 'Posyandu',       color: 'hsl(342,82%,52%)' },
    { key: 'puskesmas', label: 'Puskesmas',      color: 'hsl(168,72%,34%)' },
    { key: 'pustu',     label: 'Pustu',          color: 'hsl(176,66%,41%)' },
    { key: 'sd',        label: 'SD',             color: 'hsl(44,92%,48%)'  },
    { key: 'smp',       label: 'SMP',            color: 'hsl(251,66%,54%)' },
    { key: 'sma',       label: 'SMA',            color: 'hsl(272,58%,52%)' },
];

type KampungRow = { name: string; kecamatan: string; kantor: number; pasar: number; posyandu: number; puskesmas: number; pustu: number; sd: number; smp: number; sma: number };

const barDataKampung: KampungRow[] = [
    { name: 'Bupul I',     kecamatan: 'Elikobel', kantor: 1, pasar: 0, posyandu: 1, puskesmas: 0, pustu: 1, sd: 1, smp: 1, sma: 0 },
    { name: 'Bupul II',    kecamatan: 'Elikobel', kantor: 1, pasar: 0, posyandu: 0, puskesmas: 1, pustu: 0, sd: 1, smp: 0, sma: 0 },
    { name: 'Bupul III',   kecamatan: 'Elikobel', kantor: 1, pasar: 0, posyandu: 0, puskesmas: 0, pustu: 0, sd: 0, smp: 0, sma: 0 },
    { name: 'Bupul IV',    kecamatan: 'Elikobel', kantor: 1, pasar: 0, posyandu: 1, puskesmas: 0, pustu: 1, sd: 1, smp: 0, sma: 0 },
    { name: 'Bupul V',     kecamatan: 'Elikobel', kantor: 1, pasar: 0, posyandu: 0, puskesmas: 0, pustu: 1, sd: 1, smp: 0, sma: 0 },
    { name: 'Bupul VI',    kecamatan: 'Ulilin',   kantor: 1, pasar: 0, posyandu: 1, puskesmas: 0, pustu: 1, sd: 1, smp: 0, sma: 0 },
    { name: 'Bupul VII',   kecamatan: 'Elikobel', kantor: 1, pasar: 0, posyandu: 1, puskesmas: 0, pustu: 1, sd: 1, smp: 0, sma: 0 },
    { name: 'Bupul VIII',  kecamatan: 'Elikobel', kantor: 1, pasar: 0, posyandu: 1, puskesmas: 0, pustu: 1, sd: 1, smp: 0, sma: 0 },
    { name: 'Bupul IX',    kecamatan: 'Elikobel', kantor: 1, pasar: 0, posyandu: 0, puskesmas: 0, pustu: 1, sd: 1, smp: 0, sma: 0 },
    { name: 'Bupul X',     kecamatan: 'Elikobel', kantor: 1, pasar: 0, posyandu: 0, puskesmas: 0, pustu: 0, sd: 0, smp: 0, sma: 1 },
    { name: 'Bupul XI',    kecamatan: 'Ulilin',   kantor: 1, pasar: 0, posyandu: 1, puskesmas: 0, pustu: 1, sd: 1, smp: 1, sma: 0 },
    { name: 'Bupul XII',   kecamatan: 'Ulilin',   kantor: 1, pasar: 1, posyandu: 1, puskesmas: 0, pustu: 1, sd: 1, smp: 1, sma: 1 },
    { name: 'Bupul XIII',  kecamatan: 'Ulilin',   kantor: 1, pasar: 0, posyandu: 1, puskesmas: 0, pustu: 1, sd: 1, smp: 0, sma: 0 },
    { name: 'Muting I',    kecamatan: 'Ulilin',   kantor: 1, pasar: 0, posyandu: 0, puskesmas: 0, pustu: 1, sd: 1, smp: 1, sma: 1 },
    { name: 'Muting II',   kecamatan: 'Ulilin',   kantor: 1, pasar: 0, posyandu: 0, puskesmas: 1, pustu: 0, sd: 1, smp: 0, sma: 0 },
    { name: 'Muting III',  kecamatan: 'Ulilin',   kantor: 1, pasar: 0, posyandu: 1, puskesmas: 0, pustu: 1, sd: 2, smp: 0, sma: 0 },
    { name: 'Muting IV',   kecamatan: 'Ulilin',   kantor: 1, pasar: 0, posyandu: 1, puskesmas: 0, pustu: 1, sd: 1, smp: 1, sma: 1 },
    { name: 'Muting V',    kecamatan: 'Ulilin',   kantor: 1, pasar: 0, posyandu: 1, puskesmas: 0, pustu: 1, sd: 1, smp: 0, sma: 0 },
    { name: 'Muting VI',   kecamatan: 'Muting',   kantor: 1, pasar: 0, posyandu: 1, puskesmas: 1, pustu: 1, sd: 1, smp: 0, sma: 0 },
    { name: 'Muting VII',  kecamatan: 'Muting',   kantor: 1, pasar: 0, posyandu: 0, puskesmas: 0, pustu: 1, sd: 1, smp: 0, sma: 0 },
    { name: 'Muting VIII', kecamatan: 'Muting',   kantor: 1, pasar: 0, posyandu: 2, puskesmas: 0, pustu: 2, sd: 2, smp: 0, sma: 0 },
    { name: 'Muting IX',   kecamatan: 'Muting',   kantor: 1, pasar: 0, posyandu: 0, puskesmas: 0, pustu: 1, sd: 1, smp: 1, sma: 0 },
    { name: 'Muting X',    kecamatan: 'Muting',   kantor: 1, pasar: 0, posyandu: 1, puskesmas: 0, pustu: 1, sd: 1, smp: 0, sma: 0 },
    { name: 'Muting XI',   kecamatan: 'Muting',   kantor: 1, pasar: 0, posyandu: 1, puskesmas: 0, pustu: 1, sd: 1, smp: 0, sma: 0 },
];

const ALL_KEYS = new Set(POI_KEYS.map(k => k.key));

const barDataDistrik = ['Ulilin', 'Elikobel', 'Muting'].map((kec) => {
    const rows = barDataKampung.filter(d => d.kecamatan === kec);
    return POI_KEYS.reduce((acc, { key }) => ({ ...acc, [key]: rows.reduce((s, d) => s + (d as any)[key], 0) }), { name: kec } as any);
});

const pieData = POI_KEYS.map(k => ({
    name: k.label,
    value: barDataKampung.reduce((sum, d) => sum + (d as any)[k.key], 0),
    fill: k.color,
}));

interface Props { newsStats: NewsStats; poiStats: PoiStats; onTabChange: (tab: string) => void; }

export default function OverviewTab({ newsStats, poiStats, onTabChange }: Props) {
    const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set(ALL_KEYS));

    const isAllSelected = selectedKeys.size === ALL_KEYS.size;
    const activeKeys = POI_KEYS.filter(k => selectedKeys.has(k.key));

    const toggleKey = (key: string) => {
        if (isAllSelected) { setSelectedKeys(new Set([key])); return; }
        if (selectedKeys.has(key) && selectedKeys.size === 1) { setSelectedKeys(new Set(ALL_KEYS)); return; }
        setSelectedKeys(prev => { const n = new Set(prev); n.has(key) ? n.delete(key) : n.add(key); return n; });
    };

    return (
        <div className="flex h-full overflow-hidden">
            {/* ── Sidebar ── */}
            <aside className="w-72 shrink-0 border-r border-border bg-card flex flex-col overflow-hidden">
                {/* Scrollable stats */}
                <div className="flex-1 overflow-y-auto p-4 space-y-1 min-h-0">
                    <p className="text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-3">Ringkasan Data</p>

                    <button onClick={() => onTabChange('berita')} className="w-full text-left p-3 rounded-lg hover:bg-muted transition-colors">
                        <div className="flex items-center gap-2 mb-1">
                            <Newspaper className="h-4 w-4 text-primary" />
                            <span className="text-sm font-semibold">Berita</span>
                            <span className="ml-auto text-xl font-bold text-primary">{newsStats.total}</span>
                        </div>
                        <div className="flex gap-3 text-xs text-muted-foreground pl-6">
                            <span className="text-green-600 font-medium">{newsStats.published} Publish</span>
                            <span className="text-yellow-600 font-medium">{newsStats.draft} Draft</span>
                        </div>
                    </button>

                    <button onClick={() => onTabChange('fasilitas')} className="w-full text-left p-3 rounded-lg hover:bg-muted transition-colors">
                        <div className="flex items-center gap-2 mb-1">
                            <Building2 className="h-4 w-4 text-blue-600" />
                            <span className="text-sm font-semibold">Kantor Pemerintahan</span>
                            <span className="ml-auto text-xl font-bold text-blue-600">{poiStats.kantor}</span>
                        </div>
                        <p className="text-xs text-muted-foreground pl-6">Kantor kampung eks. transmigrasi</p>
                    </button>

                    <button onClick={() => onTabChange('fasilitas')} className="w-full text-left p-3 rounded-lg hover:bg-muted transition-colors">
                        <div className="flex items-center gap-2 mb-1">
                            <GraduationCap className="h-4 w-4 text-yellow-600" />
                            <span className="text-sm font-semibold">Pendidikan</span>
                            <span className="ml-auto text-xl font-bold text-yellow-600">{poiStats.pendidikan}</span>
                        </div>
                        <div className="flex gap-3 text-xs text-muted-foreground pl-6">
                            <span>SD {poiStats.sd}</span>
                            <span>SMP {poiStats.smp}</span>
                            <span>SMA {poiStats.sma}</span>
                        </div>
                    </button>

                    <button onClick={() => onTabChange('fasilitas')} className="w-full text-left p-3 rounded-lg hover:bg-muted transition-colors">
                        <div className="flex items-center gap-2 mb-1">
                            <HeartPulse className="h-4 w-4 text-red-600" />
                            <span className="text-sm font-semibold">Kesehatan</span>
                            <span className="ml-auto text-xl font-bold text-red-600">{poiStats.kesehatan}</span>
                        </div>
                        <div className="flex gap-3 text-xs text-muted-foreground pl-6">
                            <span>Posyandu {poiStats.posyandu}</span>
                            <span>PKM {poiStats.puskesmas}</span>
                            <span>Pustu {poiStats.pustu}</span>
                        </div>
                    </button>

                    <button onClick={() => onTabChange('kampung')} className="w-full text-left p-3 rounded-lg hover:bg-muted transition-colors">
                        <div className="flex items-center gap-2 mb-1">
                            <Home className="h-4 w-4 text-emerald-600" />
                            <span className="text-sm font-semibold">Kampung</span>
                            <span className="ml-auto text-xl font-bold text-emerald-600">24</span>
                        </div>
                        <div className="flex gap-3 text-xs text-muted-foreground pl-6">
                            <span className="text-emerald-600">Ulilin 9</span>
                            <span className="text-sky-600">Elikobel 9</span>
                            <span className="text-violet-600">Muting 6</span>
                        </div>
                    </button>
                </div>

                {/* Fixed: Akses Cepat (always visible at bottom) */}
                <div className="shrink-0 p-4 border-t border-border">
                    <p className="text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-3">Akses Cepat</p>
                    <div className="space-y-1">
                        {[
                            { label: 'Peta Interaktif', href: '/map' },
                            { label: 'Peta Analisis',   href: '/analysis' },
                            { label: 'Halaman Publik',  href: '/' },
                        ].map(({ label, href }) => (
                            <Link key={href} href={href} className="flex items-center justify-between px-3 py-2 rounded-md text-sm hover:bg-muted transition-colors">
                                {label} <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                            </Link>
                        ))}
                    </div>
                </div>
            </aside>

            {/* ── Main area ── */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Map — fills all available space */}
                <div className="flex-1 overflow-hidden">
                    <DashboardMap />
                </div>

                {/* Charts row — fixed height */}
                <div className="shrink-0 border-t border-border bg-card" style={{ height: 260 }}>
                    <div className="grid grid-cols-3 h-full divide-x divide-border">

                        {/* Chart 1: Distribusi Fasilitas per Distrik */}
                        <div className="flex flex-col p-3 overflow-hidden">
                            <div className="flex items-center justify-between mb-2 shrink-0">
                                <p className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Fasilitas per Distrik</p>
                            </div>
                            {/* Facility filter pills */}
                            <div className="flex flex-wrap gap-1 mb-2 shrink-0">
                                <button
                                    onClick={() => setSelectedKeys(new Set(ALL_KEYS))}
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors ${isAllSelected ? 'bg-foreground text-background border-foreground' : 'border-border text-muted-foreground'}`}
                                >Semua</button>
                                {POI_KEYS.map(k => {
                                    const active = selectedKeys.has(k.key);
                                    return (
                                        <button key={k.key} onClick={() => toggleKey(k.key)}
                                            style={active && !isAllSelected ? { backgroundColor: k.color, borderColor: k.color, color: '#fff' } : { borderColor: k.color, color: active ? k.color : '#94a3b8' }}
                                            className="px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors"
                                        >{k.label}</button>
                                    );
                                })}
                            </div>
                            <div className="flex-1 min-h-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={barDataDistrik} margin={{ top: 2, right: 4, left: -24, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                                        <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                                        <Tooltip />
                                        {activeKeys.map(k => <Bar key={k.key} dataKey={k.key} name={k.label} stackId="a" fill={k.color} />)}
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Chart 2: Fasilitas per Kampung */}
                        <div className="flex flex-col p-3 overflow-hidden">
                            <p className="text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-2 shrink-0">Fasilitas per Kampung</p>
                            <div className="flex-1 min-h-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={barDataKampung} margin={{ top: 2, right: 4, left: -24, bottom: 28 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis dataKey="name" tick={{ fontSize: 8 }} angle={-45} textAnchor="end" interval={0} />
                                        <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                                        <Tooltip />
                                        {POI_KEYS.map(k => <Bar key={k.key} dataKey={k.key} name={k.label} stackId="a" fill={k.color} />)}
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Chart 3: Komposisi Fasilitas */}
                        <div className="flex flex-col p-3 overflow-hidden">
                            <p className="text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-2 shrink-0">Komposisi Fasilitas</p>
                            <div className="flex-1 min-h-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={pieData} cx="50%" cy="45%" innerRadius={35} outerRadius={65} dataKey="value" paddingAngle={2} />
                                        <Tooltip formatter={(v, n) => [v, n]} />
                                        <Legend iconType="square" iconSize={8} wrapperStyle={{ fontSize: 9 }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
