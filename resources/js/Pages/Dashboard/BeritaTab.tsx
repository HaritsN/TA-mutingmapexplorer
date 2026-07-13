import { useState, useMemo } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Pencil, Trash2, Eye, EyeOff, X } from 'lucide-react';

export interface NewsItem { id: number; title: string; slug: string; content: string; category: string | null; image_url: string | null; is_published: boolean; published_at: string | null; views: number; }

const EMPTY_FORM = { title: '', content: '', category: '', image_url: '', is_published: false as boolean, published_at: '' };

const CATEGORIES = ['Kesehatan', 'Pendidikan', 'Infrastruktur', 'Ekonomi', 'Profil Wilayah', 'Kegiatan'];

export default function BeritaTab({ newsList }: { newsList: NewsItem[] }) {
    const [modal,  setModal]  = useState<'create' | 'edit' | 'preview' | null>(null);
    const [form,   setForm]   = useState({ ...EMPTY_FORM });
    const [editId, setEditId] = useState<number | null>(null);
    const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');
    const [search, setSearch] = useState('');
    const [preview, setPreview] = useState<NewsItem | null>(null);

    const filtered = useMemo(() => {
        let list = newsList;
        if (filter === 'published') list = list.filter(n => n.is_published);
        if (filter === 'draft')     list = list.filter(n => !n.is_published);
        if (search) list = list.filter(n => n.title.toLowerCase().includes(search.toLowerCase()) || (n.category ?? '').toLowerCase().includes(search.toLowerCase()));
        return list;
    }, [newsList, filter, search]);

    function openCreate() { setForm({ ...EMPTY_FORM }); setEditId(null); setModal('create'); }
    function openEdit(n: NewsItem) {
        setForm({ title: n.title, content: n.content, category: n.category ?? '', image_url: n.image_url ?? '', is_published: n.is_published, published_at: n.published_at ?? '' });
        setEditId(n.id); setModal('edit');
    }
    function openPreview(n: NewsItem) { setPreview(n); setModal('preview'); }
    function closeModal() { setModal(null); setEditId(null); setPreview(null); }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const data = { ...form, published_at: form.is_published && !form.published_at ? new Date().toISOString().split('T')[0] : (form.published_at || null) };
        if (modal === 'create') {
            router.post(route('news.store'), data, { preserveState: true, preserveScroll: true, onSuccess: closeModal });
        } else if (modal === 'edit' && editId) {
            router.put(route('news.update', editId), data, { preserveState: true, preserveScroll: true, onSuccess: closeModal });
        }
    }

    function handleDelete(id: number) {
        if (!confirm('Hapus berita ini?')) return;
        router.delete(route('news.destroy', id), { preserveState: true, preserveScroll: true });
    }

    function togglePublish(n: NewsItem) {
        router.put(route('news.update', n.id), {
            title: n.title, content: n.content, category: n.category, image_url: n.image_url,
            is_published: !n.is_published, published_at: !n.is_published ? new Date().toISOString().split('T')[0] : null,
        }, { preserveState: true, preserveScroll: true });
    }

    const f = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
        setForm(prev => ({ ...prev, [field]: e.target.value }));
    const fBool = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm(prev => ({ ...prev, [field]: e.target.checked }));

    return (
        <div className="h-full flex flex-col">
            {/* Toolbar */}
            <div className="shrink-0 px-4 py-3 border-b border-border bg-card flex flex-wrap items-center gap-3">
                <div className="flex rounded-md border border-border overflow-hidden text-xs font-medium">
                    {([['all','Semua'],['published','Dipublikasikan'],['draft','Draft']] as const).map(([v,l]) => (
                        <button key={v} onClick={() => setFilter(v)} className={`px-3 py-1.5 transition-colors ${filter===v ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-muted'}`}>{l}</button>
                    ))}
                </div>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari judul / kategori…" className="border border-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-52" />
                <button onClick={openCreate} className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90">
                    <Plus className="h-3.5 w-3.5" />Tambah Berita
                </button>
            </div>

            {/* Table */}
            <div className="flex-1 overflow-auto">
                <table className="min-w-full text-sm">
                    <thead className="bg-muted/50 sticky top-0">
                        <tr>{['#','Judul','Kategori','Status','Tanggal','Views','Aksi'].map(h => <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {filtered.map((n, i) => (
                            <tr key={n.id} className="hover:bg-muted/30">
                                <td className="px-3 py-2 text-xs text-muted-foreground">{i+1}</td>
                                <td className="px-3 py-2 max-w-xs">
                                    <p className="font-medium truncate">{n.title}</p>
                                </td>
                                <td className="px-3 py-2">
                                    {n.category && <span className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary font-medium">{n.category}</span>}
                                </td>
                                <td className="px-3 py-2">
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${n.is_published ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        {n.is_published ? 'Dipublikasikan' : 'Draft'}
                                    </span>
                                </td>
                                <td className="px-3 py-2 text-xs text-muted-foreground">{n.published_at ?? '—'}</td>
                                <td className="px-3 py-2 text-xs text-muted-foreground">{n.views}</td>
                                <td className="px-3 py-2">
                                    <div className="flex gap-1">
                                        <button onClick={() => openPreview(n)} className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground" title="Preview"><Eye className="h-3.5 w-3.5" /></button>
                                        <button onClick={() => togglePublish(n)} className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground" title={n.is_published ? 'Jadikan Draft' : 'Publikasikan'}>
                                            {n.is_published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5 text-green-600" />}
                                        </button>
                                        <button onClick={() => openEdit(n)} className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"><Pencil className="h-3.5 w-3.5" /></button>
                                        <button onClick={() => handleDelete(n.id)} className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filtered.length === 0 && <tr><td colSpan={7} className="px-3 py-8 text-center text-muted-foreground">Tidak ada berita.</td></tr>}
                    </tbody>
                </table>
            </div>

            {/* Create/Edit Modal */}
            {(modal === 'create' || modal === 'edit') && (
                <div className="fixed inset-0 z-[1500] flex items-center justify-center bg-black/40">
                    <div className="bg-card rounded-xl shadow-xl w-full max-w-2xl mx-4 overflow-hidden">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                            <h3 className="font-semibold">{modal === 'create' ? 'Tambah Berita' : 'Edit Berita'}</h3>
                            <button onClick={closeModal}><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-5 space-y-3 max-h-[75vh] overflow-y-auto">
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">Judul *</label>
                                <input value={form.title} onChange={f('title')} required className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Kategori</label>
                                    <select value={form.category} onChange={f('category')} className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                                        <option value="">— Pilih kategori —</option>
                                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground">Tanggal Publikasi</label>
                                    <input type="date" value={form.published_at} onChange={f('published_at')} className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">URL Gambar</label>
                                <input type="url" value={form.image_url} onChange={f('image_url')} className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">Isi Berita *</label>
                                <textarea value={form.content} onChange={f('content')} required rows={8} className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-y" />
                            </div>
                            <div className="flex items-center gap-2">
                                <input type="checkbox" id="is_published" checked={form.is_published} onChange={fBool('is_published')} className="rounded border-gray-300" />
                                <label htmlFor="is_published" className="text-sm">Publikasikan sekarang</label>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={closeModal} className="px-4 py-2 text-sm rounded-md border border-border hover:bg-muted">Batal</button>
                                <button type="submit" className="px-4 py-2 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Preview Modal */}
            {modal === 'preview' && preview && (
                <div className="fixed inset-0 z-[1500] flex items-center justify-center bg-black/40">
                    <div className="bg-card rounded-xl shadow-xl w-full max-w-2xl mx-4 overflow-hidden">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                            <h3 className="font-semibold text-sm truncate">{preview.title}</h3>
                            <button onClick={closeModal}><X className="h-4 w-4" /></button>
                        </div>
                        <div className="p-5 max-h-[70vh] overflow-y-auto">
                            <div className="flex gap-2 mb-3 text-xs text-muted-foreground">
                                {preview.category && <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{preview.category}</span>}
                                <span>{preview.published_at ?? '—'}</span>
                                <span>{preview.views} views</span>
                            </div>
                            {preview.image_url && <img src={preview.image_url} alt="" className="w-full h-48 object-cover rounded-lg mb-4" />}
                            <div className="text-sm whitespace-pre-wrap leading-relaxed">{preview.content}</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
