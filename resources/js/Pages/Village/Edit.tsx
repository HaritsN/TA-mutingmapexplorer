import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/Card';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';

interface VillageItem {
    id: number; nama_upt: string; nama_kampung: string; kecamatan: string;
    tahun_penempatan: number; jumlah_awal_kk: number;
}

export default function VillageEdit({ village, kecamatan }: { village: VillageItem; kecamatan: string[] }) {
    const { data, setData, patch, processing, errors } = useForm({
        nama_upt:          village.nama_upt,
        nama_kampung:      village.nama_kampung,
        kecamatan:         village.kecamatan,
        tahun_penempatan:  village.tahun_penempatan,
        jumlah_awal_kk:    village.jumlah_awal_kk,
    });

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Edit Kampung</h2>}>
            <Head title="Edit Kampung" />
            <div className="py-12">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <Card>
                        <CardHeader><CardTitle>Edit: {village.nama_upt} — {village.nama_kampung}</CardTitle></CardHeader>
                        <CardContent>
                            <form onSubmit={e => { e.preventDefault(); patch(route('village.update', village.id)); }} className="space-y-5">

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <InputLabel htmlFor="nama_upt" value="Nama UPT" />
                                        <TextInput id="nama_upt" className="mt-1 block w-full" value={data.nama_upt} onChange={e => setData('nama_upt', e.target.value)} required />
                                        <InputError message={errors.nama_upt} className="mt-2" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="nama_kampung" value="Nama Kampung/Desa" />
                                        <TextInput id="nama_kampung" className="mt-1 block w-full" value={data.nama_kampung} onChange={e => setData('nama_kampung', e.target.value)} required />
                                        <InputError message={errors.nama_kampung} className="mt-2" />
                                    </div>
                                </div>

                                <div>
                                    <InputLabel htmlFor="kecamatan" value="Kecamatan" />
                                    <select id="kecamatan" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" value={data.kecamatan} onChange={e => setData('kecamatan', e.target.value)} required>
                                        {kecamatan.map(k => <option key={k} value={k}>{k}</option>)}
                                    </select>
                                    <InputError message={errors.kecamatan} className="mt-2" />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <InputLabel htmlFor="tahun_penempatan" value="Tahun Penempatan" />
                                        <TextInput id="tahun_penempatan" type="number" min={1900} max={2100} className="mt-1 block w-full" value={data.tahun_penempatan} onChange={e => setData('tahun_penempatan', parseInt(e.target.value) || 0)} required />
                                        <InputError message={errors.tahun_penempatan} className="mt-2" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="jumlah_awal_kk" value="Jumlah Awal KK" />
                                        <TextInput id="jumlah_awal_kk" type="number" min={0} className="mt-1 block w-full" value={data.jumlah_awal_kk} onChange={e => setData('jumlah_awal_kk', parseInt(e.target.value) || 0)} required />
                                        <InputError message={errors.jumlah_awal_kk} className="mt-2" />
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-4 border-t">
                                    <PrimaryButton disabled={processing}>{processing ? 'Menyimpan…' : 'Simpan Perubahan'}</PrimaryButton>
                                    <Link href={route('village.show', village.id)}><SecondaryButton type="button">Batal</SecondaryButton></Link>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
