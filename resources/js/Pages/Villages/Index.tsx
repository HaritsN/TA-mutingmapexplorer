import { Head } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import { Search, MapPin, GraduationCap, HeartPulse } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

interface Village {
    id: number;
    nama_upt: string;
    nama_kampung: string;
    kecamatan: string;
    tahun_penempatan: number;
    jumlah_awal_kk: number;
    edu_count: number;
    health_count: number;
}

function CountBadge({ value, type }: { value: number; type: 'edu' | 'health' }) {
    const base = 'inline-flex items-center justify-center min-w-[1.75rem] rounded-full px-2 py-0.5 text-xs font-semibold';
    if (value === 0) return <span className={`${base} bg-gray-100 text-gray-400`}>0</span>;
    if (type === 'edu')    return <span className={`${base} bg-blue-100 text-blue-700`}>{value}</span>;
    return <span className={`${base} bg-red-100 text-red-700`}>{value}</span>;
}

export default function VillagesIndex({ villages }: { villages: Village[] }) {
    const [search, setSearch] = useState('');

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return villages;
        return villages.filter(v =>
            v.nama_kampung.toLowerCase().includes(q) ||
            v.nama_upt.toLowerCase().includes(q) ||
            v.kecamatan.toLowerCase().includes(q)
        );
    }, [villages, search]);

    // Group by kecamatan preserving order
    const grouped = useMemo(() => {
        const map = new Map<string, Village[]>();
        for (const v of filtered) {
            if (!map.has(v.kecamatan)) map.set(v.kecamatan, []);
            map.get(v.kecamatan)!.push(v);
        }
        return map;
    }, [filtered]);

    const totals = useMemo(() => ({
        kk:     villages.reduce((s, v) => s + v.jumlah_awal_kk, 0),
        edu:    villages.reduce((s, v) => s + v.edu_count, 0),
        health: villages.reduce((s, v) => s + v.health_count, 0),
    }), [villages]);

    return (
        <PublicLayout>
            <Head title="Daftar Kampung" />
            <div className="container py-10">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="font-heading text-2xl font-bold">Daftar Kampung Eks. Transmigrasi</h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            {villages.length} kampung &middot; {totals.kk.toLocaleString()} KK awal
                        </p>
                    </div>
                    <div className="relative w-full md:w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Cari kampung, UPT, kecamatan..."
                            className="w-full rounded-md border border-border bg-white pl-9 pr-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* Summary cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                    {[
                        { label: 'Total Kampung',   value: villages.length,                   color: 'bg-primary/10 text-primary' },
                        { label: 'Total KK Awal',   value: totals.kk.toLocaleString(),        color: 'bg-amber-100 text-amber-700' },
                        { label: 'Fasilitas Pendidikan', value: totals.edu,                   color: 'bg-blue-100 text-blue-700' },
                        { label: 'Fasilitas Kesehatan',  value: totals.health,                color: 'bg-red-100 text-red-700' },
                    ].map(c => (
                        <div key={c.label} className={`rounded-xl p-4 ${c.color}`}>
                            <p className="text-2xl font-bold">{c.value}</p>
                            <p className="text-xs font-medium mt-0.5 opacity-80">{c.label}</p>
                        </div>
                    ))}
                </div>

                {/* Table */}
                {filtered.length === 0 ? (
                    <div className="rounded-xl border border-border bg-card p-12 text-center text-muted-foreground">
                        Tidak ada kampung yang sesuai pencarian.
                    </div>
                ) : (
                    <div className="rounded-xl border border-border bg-card overflow-hidden">
                        <table className="min-w-full divide-y divide-border text-sm">
                            <thead className="bg-muted">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">No.</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Nama UPT</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Nama Kampung/Desa</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Kecamatan</th>
                                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tahun</th>
                                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">KK Awal</th>
                                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-blue-600">
                                        <span className="flex items-center justify-center gap-1"><GraduationCap className="h-3.5 w-3.5" />Pendidikan</span>
                                    </th>
                                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-red-600">
                                        <span className="flex items-center justify-center gap-1"><HeartPulse className="h-3.5 w-3.5" />Kesehatan</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {Array.from(grouped.entries()).map(([kec, rows]) => (
                                    <>
                                        {/* Kecamatan group header */}
                                        <tr key={`grp-${kec}`} className="bg-muted/60">
                                            <td colSpan={8} className="px-4 py-2">
                                                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                                                    <MapPin className="h-3.5 w-3.5 text-primary" />
                                                    Kecamatan {kec}
                                                    <span className="ml-auto font-normal normal-case tracking-normal">{rows.length} kampung</span>
                                                </span>
                                            </td>
                                        </tr>
                                        {rows.map((v, i) => (
                                            <tr key={v.id} className="hover:bg-muted/40 transition-colors">
                                                <td className="px-4 py-3 text-muted-foreground text-xs">{i + 1}</td>
                                                <td className="px-4 py-3 font-semibold text-foreground whitespace-nowrap">{v.nama_upt}</td>
                                                <td className="px-4 py-3 text-foreground">{v.nama_kampung}</td>
                                                <td className="px-4 py-3 text-muted-foreground">{v.kecamatan}</td>
                                                <td className="px-4 py-3 text-center tabular-nums">{v.tahun_penempatan}</td>
                                                <td className="px-4 py-3 text-center tabular-nums font-medium">{v.jumlah_awal_kk.toLocaleString()}</td>
                                                <td className="px-4 py-3 text-center"><CountBadge value={v.edu_count} type="edu" /></td>
                                                <td className="px-4 py-3 text-center"><CountBadge value={v.health_count} type="health" /></td>
                                            </tr>
                                        ))}
                                    </>
                                ))}
                            </tbody>
                            {/* Footer totals */}
                            <tfoot className="border-t-2 border-border bg-muted font-semibold">
                                <tr>
                                    <td colSpan={5} className="px-4 py-3 text-sm">Total</td>
                                    <td className="px-4 py-3 text-center tabular-nums text-sm">
                                        {filtered.reduce((s, v) => s + v.jumlah_awal_kk, 0).toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3 text-center text-blue-700 text-sm">
                                        {filtered.reduce((s, v) => s + v.edu_count, 0)}
                                    </td>
                                    <td className="px-4 py-3 text-center text-red-700 text-sm">
                                        {filtered.reduce((s, v) => s + v.health_count, 0)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
