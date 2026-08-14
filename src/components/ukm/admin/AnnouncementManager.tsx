'use client';

import { useState, useTransition } from 'react';
import type { Announcement } from '@/lib/types';
import {
  createAnnouncement,
  updateAnnouncement,
  toggleAnnouncementActive,
  deleteAnnouncement,
} from '@/app/ukm/admin/announcements/actions';

interface Props {
  initialAnnouncements: Announcement[];
}

export default function AnnouncementManager({ initialAnnouncements }: Props) {
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements);
  const [search, setSearch] = useState('');
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all');

  // Form state (for create & edit)
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formLinkUrl, setFormLinkUrl] = useState('');
  const [formIsActive, setFormIsActive] = useState(true);

  // Delete modal state
  const [deletingItem, setDeletingItem] = useState<Announcement | null>(null);

  const [isPending, startTransition] = useTransition();
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  function showMsg(msg: string, isError = false) {
    if (isError) {
      setError(msg);
      setSuccessMsg(null);
    } else {
      setSuccessMsg(msg);
      setError(null);
    }
    setTimeout(() => {
      setError(null);
      setSuccessMsg(null);
    }, 4000);
  }

  function resetForm() {
    setEditingId(null);
    setFormTitle('');
    setFormDescription('');
    setFormLinkUrl('');
    setFormIsActive(true);
    setShowForm(false);
  }

  function startEdit(item: Announcement) {
    setEditingId(item.id);
    setFormTitle(item.title);
    setFormDescription(item.description || '');
    setFormLinkUrl(item.link_url);
    setFormIsActive(item.is_active);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function normalizeUrl(url: string): string {
    const trimmed = url.trim();
    if (!trimmed) return '';
    if (!/^https?:\/\//i.test(trimmed)) {
      return `https://${trimmed}`;
    }
    return trimmed;
  }

  // ─── Form Submit ─────────────────────────────────────────────────────────────
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formTitle.trim()) return showMsg('Judul pengumuman harus diisi.', true);
    if (!formLinkUrl.trim()) return showMsg('Link URL harus diisi.', true);

    const formattedUrl = normalizeUrl(formLinkUrl);
    setFormLinkUrl(formattedUrl);

    setLoadingAction('submit');
    startTransition(async () => {
      if (editingId) {
        // Edit mode
        const res = await updateAnnouncement(
          editingId,
          formTitle,
          formDescription,
          formattedUrl,
          formIsActive
        );
        if (res.success) {
          setAnnouncements((prev) =>
            prev.map((a) =>
              a.id === editingId
                ? {
                    ...a,
                    title: formTitle.trim(),
                    description: formDescription.trim() || null,
                    link_url: formattedUrl,
                    is_active: formIsActive,
                  }
                : a
            )
          );
          showMsg('Pengumuman berhasil diperbarui!');
          resetForm();
        } else {
          showMsg(res.error || 'Gagal mengedit pengumuman.', true);
        }
      } else {
        // Create mode
        const res = await createAnnouncement(
          formTitle,
          formDescription,
          formattedUrl,
          formIsActive
        );
        if (res.success && res.announcement) {
          setAnnouncements((prev) => [res.announcement!, ...prev]);
          showMsg('Pengumuman baru berhasil dibuat!');
          resetForm();
        } else {
          showMsg(res.error || 'Gagal membuat pengumuman.', true);
        }
      }
      setLoadingAction(null);
    });
  }

  // ─── Quick Toggle Active ─────────────────────────────────────────────────────
  function handleToggle(item: Announcement) {
    setLoadingAction('toggle-' + item.id);
    startTransition(async () => {
      const res = await toggleAnnouncementActive(item.id, item.is_active);
      if (res.success) {
        setAnnouncements((prev) =>
          prev.map((a) => (a.id === item.id ? { ...a, is_active: res.is_active! } : a))
        );
        showMsg(
          `Status pengumuman "${item.title}" diubah menjadi ${
            res.is_active ? 'Aktif' : 'Non-aktif'
          }.`
        );
      } else {
        showMsg(res.error || 'Gagal mengubah status.', true);
      }
      setLoadingAction(null);
    });
  }

  // ─── Delete Action ───────────────────────────────────────────────────────────
  function confirmDelete() {
    if (!deletingItem) return;
    const item = deletingItem;
    setLoadingAction('delete-' + item.id);
    startTransition(async () => {
      const res = await deleteAnnouncement(item.id);
      if (res.success) {
        setAnnouncements((prev) => prev.filter((a) => a.id !== item.id));
        showMsg(`Pengumuman "${item.title}" berhasil dihapus.`);
        setDeletingItem(null);
      } else {
        showMsg(res.error || 'Gagal menghapus pengumuman.', true);
      }
      setLoadingAction(null);
    });
  }

  // Filtered list
  const filtered = announcements.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      (a.description || '').toLowerCase().includes(search.toLowerCase());
    const matchesActive =
      filterActive === 'all'
        ? true
        : filterActive === 'active'
        ? a.is_active
        : !a.is_active;
    return matchesSearch && matchesActive;
  });

  return (
    <div className="space-y-6">
      {/* ─── Flash Messages ─── */}
      {(error || successMsg) && (
        <div
          className={`p-4 rounded-2xl border text-sm font-body flex items-center justify-between transition-all ${
            error
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          <span>{error || successMsg}</span>
          <button
            onClick={() => {
              setError(null);
              setSuccessMsg(null);
            }}
            className="font-bold ml-4 hover:opacity-70"
          >
            ✕
          </button>
        </div>
      )}

      {/* ─── Top Bar: Create Button & Search/Filter ─── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <button
          onClick={() => {
            if (showForm && !editingId) {
              resetForm();
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-brand-secondary text-white font-heading font-semibold text-sm hover:bg-brand-secondary-hover transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          {showForm && !editingId ? 'Tutup Form' : 'Tambah Pengumuman Baru'}
        </button>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Cari pengumuman..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-64 pl-9 pr-4 py-2 rounded-xl border border-border-main text-xs font-body text-fg-primary focus:outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10 bg-white"
            />
            <svg
              className="w-4 h-4 text-fg-muted absolute left-3 top-2.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Filter Active */}
          <select
            value={filterActive}
            onChange={(e) => setFilterActive(e.target.value as 'all' | 'active' | 'inactive')}
            className="px-3 py-2 rounded-xl border border-border-main text-xs font-heading text-fg-primary bg-white focus:outline-none focus:border-brand-secondary"
          >
            <option value="all">Semua Status ({announcements.length})</option>
            <option value="active">Aktif ({announcements.filter((a) => a.is_active).length})</option>
            <option value="inactive">Non-Aktif ({announcements.filter((a) => !a.is_active).length})</option>
          </select>
        </div>
      </div>

      {/* ─── Form Card (Create or Edit) ─── */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-brand-secondary/30 bg-white p-6 shadow-custom-sm space-y-4 transition-all"
        >
          <div className="flex items-center justify-between border-b border-border-main pb-3">
            <h3 className="font-heading font-bold text-fg-primary text-base flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-brand-secondary" />
              {editingId ? 'Edit Pengumuman / Quiz' : 'Pengumuman / Quiz Baru'}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="text-fg-muted hover:text-fg-primary font-heading text-xs"
            >
              ✕ Batal
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-body text-xs font-semibold text-fg-primary block mb-1">
                Judul Pengumuman / Quiz *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Quiz Rulebook Sparring Mingguan #1"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border-main text-sm font-body text-fg-primary focus:outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10"
              />
            </div>

            <div>
              <label className="font-body text-xs font-semibold text-fg-primary block mb-1">
                Link URL (Google Form, Notion, Drive, dll) *
              </label>
              <input
                type="text"
                required
                placeholder="https://forms.google.com/ atau www.google.com"
                value={formLinkUrl}
                onChange={(e) => setFormLinkUrl(e.target.value)}
                onBlur={() => setFormLinkUrl(normalizeUrl(formLinkUrl))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border-main text-sm font-body text-fg-primary focus:outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10"
              />
            </div>
          </div>

          <div>
            <label className="font-body text-xs font-semibold text-fg-primary block mb-1">
              Deskripsi / Petunjuk (Opsional)
            </label>
            <textarea
              rows={3}
              placeholder="Jelaskan secara singkat mengenai quiz atau pengumuman ini..."
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border-main text-sm font-body text-fg-primary placeholder:text-fg-muted focus:outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10 resize-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formIsActive}
                onChange={(e) => setFormIsActive(e.target.checked)}
                className="w-4 h-4 rounded text-brand-secondary focus:ring-brand-secondary border-border-main"
              />
              <span className="font-heading text-xs font-medium text-fg-primary">
                Aktifkan sekarang (tampilkan di dashboard member)
              </span>
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 rounded-xl border border-border-main text-fg-muted font-heading text-xs hover:border-border-hover transition-all"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isPending && loadingAction === 'submit'}
                className="px-5 py-2 rounded-xl bg-brand-secondary text-white font-heading font-semibold text-xs hover:bg-brand-secondary-hover transition-all disabled:opacity-50"
              >
                {loadingAction === 'submit'
                  ? 'Menyimpan...'
                  : editingId
                  ? 'Simpan Perubahan'
                  : 'Buat Pengumuman'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* ─── List Cards ─── */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border-hover bg-bg-surface p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-white border border-border-main flex items-center justify-center mx-auto mb-3 text-fg-muted">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
          </div>
          <p className="font-heading font-semibold text-fg-primary text-sm mb-1">
            {search || filterActive !== 'all'
              ? 'Tidak ada pengumuman yang sesuai filter'
              : 'Belum ada pengumuman atau quiz'}
          </p>
          <p className="font-body text-xs text-fg-muted max-w-sm mx-auto">
            Klik tombol &ldquo;Tambah Pengumuman Baru&rdquo; di atas untuk membuat pengumuman atau quiz baru bagi anggota.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const isToggling = loadingAction === 'toggle-' + item.id;
            return (
              <div
                key={item.id}
                className={`rounded-3xl border bg-white p-5 shadow-custom-sm flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  item.is_active ? 'border-border-main' : 'border-slate-200 opacity-75 bg-slate-50/50'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-heading font-bold uppercase tracking-wider border ${
                        item.is_active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {item.is_active ? '✓ Aktif' : '○ Non-Aktif'}
                    </span>
                    <span className="font-body text-[11px] text-fg-muted">
                      {new Date(item.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <h4 className="font-heading font-extrabold text-base text-fg-primary leading-snug">
                    {item.title}
                  </h4>

                  {item.description && (
                    <p className="font-body text-xs text-fg-secondary leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  )}

                  <a
                    href={item.link_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-brand-secondary hover:underline break-all pt-1"
                  >
                    <span>🔗 {item.link_url}</span>
                    <svg className="w-3 h-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>

                {/* Actions bottom bar */}
                <div className="flex items-center justify-between border-t border-border-main pt-3 text-xs">
                  <button
                    onClick={() => handleToggle(item)}
                    disabled={isToggling || isPending}
                    className={`font-heading font-semibold px-3 py-1 rounded-xl border transition-all ${
                      item.is_active
                        ? 'border-slate-300 text-slate-600 hover:bg-slate-100'
                        : 'border-emerald-300 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                    }`}
                  >
                    {isToggling ? '...' : item.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => startEdit(item)}
                      className="px-3 py-1 rounded-xl border border-border-main text-fg-secondary hover:text-fg-primary hover:border-border-hover font-heading font-medium transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeletingItem(item)}
                      className="px-3 py-1 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-heading font-medium transition-colors"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─── Delete Confirmation Modal ─── */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 bg-fg-primary/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-border-main space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <div className="text-center">
              <h4 className="font-heading font-bold text-fg-primary text-base">Hapus Pengumuman?</h4>
              <p className="font-body text-xs text-fg-muted mt-1">
                Apakah Anda yakin ingin menghapus <strong>&ldquo;{deletingItem.title}&rdquo;</strong>? Pengumuman ini akan hilang dari dashboard member.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setDeletingItem(null)}
                className="flex-1 py-2.5 rounded-xl border border-border-main text-fg-muted font-heading font-semibold text-xs hover:border-border-hover transition-all"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                disabled={loadingAction === 'delete-' + deletingItem.id}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-heading font-semibold text-xs hover:bg-red-700 transition-all disabled:opacity-50"
              >
                {loadingAction === 'delete-' + deletingItem.id ? 'Hapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
