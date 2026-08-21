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
          className={`p-4 rounded-2xl border-2 border-[#18181B] text-xs sm:text-sm font-body font-bold flex items-center justify-between shadow-[3px_3px_0px_#18181B] ${
            error
              ? 'bg-[#FFF1F2] text-[#E11D48]'
              : 'bg-[#F0FDFA] text-[#0D9488]'
          }`}
        >
          <span>{error || successMsg}</span>
          <button
            onClick={() => {
              setError(null);
              setSuccessMsg(null);
            }}
            className="font-bold ml-4 p-1 hover:opacity-70"
          >
            ✕
          </button>
        </div>
      )}

      {/* ─── Top Bar: Create Button & Search/Filter ─── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 flex-wrap">
        <button
          onClick={() => {
            if (showForm && !editingId) {
              resetForm();
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5E36] text-white font-display font-bold text-xs sm:text-sm border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] hover:bg-[#E84B25] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px] active:translate-y-0 transition-all duration-200"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          {showForm && !editingId ? 'Tutup Form' : 'Tambah Pengumuman Baru'}
        </button>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Cari pengumuman..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-60 pl-9 pr-4 py-2 rounded-xl border-2 border-[#18181B] text-xs font-body text-[#18181B] focus:outline-none focus:border-[#FF5E36] bg-white shadow-[2px_2px_0px_#18181B]"
            />
            <svg
              className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-2.5"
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
            className="px-3 py-2 rounded-xl border-2 border-[#18181B] text-xs font-display font-bold text-[#18181B] bg-white focus:outline-none focus:border-[#FF5E36] shadow-[2px_2px_0px_#18181B]"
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
          className="rounded-2xl border-2 border-[#18181B] bg-white p-5 sm:p-6 shadow-[4px_4px_0px_#18181B] space-y-4"
        >
          <div className="flex items-center justify-between border-b-2 border-[#18181B]/10 pb-3">
            <h3 className="font-display font-bold text-[#18181B] text-base flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#FF5E36]" />
              {editingId ? 'Edit Pengumuman / Quiz' : 'Pengumuman / Quiz Baru'}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="text-[#4B5563] hover:text-[#18181B] font-display font-semibold text-xs p-1"
            >
              ✕ Batal
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-display text-xs font-bold text-[#18181B] block mb-1">
                Judul Pengumuman / Quiz <span className="text-[#FF5E36]">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Quiz Rulebook Sparring Mingguan #1"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#18181B] text-sm font-body text-[#18181B] focus:outline-none focus:border-[#FF5E36] shadow-[1px_1px_0px_#18181B]"
              />
            </div>

            <div>
              <label className="font-display text-xs font-bold text-[#18181B] block mb-1">
                Link URL (Google Form, Notion, Drive, dll) <span className="text-[#FF5E36]">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="https://forms.google.com/..."
                value={formLinkUrl}
                onChange={(e) => setFormLinkUrl(e.target.value)}
                onBlur={() => setFormLinkUrl(normalizeUrl(formLinkUrl))}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#18181B] text-sm font-body text-[#18181B] focus:outline-none focus:border-[#FF5E36] shadow-[1px_1px_0px_#18181B]"
              />
            </div>
          </div>

          <div>
            <label className="font-display text-xs font-bold text-[#18181B] block mb-1">
              Deskripsi / Petunjuk (Opsional)
            </label>
            <textarea
              rows={3}
              placeholder="Jelaskan secara singkat mengenai quiz atau pengumuman ini..."
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#18181B] text-sm font-body text-[#18181B] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#FF5E36] resize-none shadow-[1px_1px_0px_#18181B]"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formIsActive}
                onChange={(e) => setFormIsActive(e.target.checked)}
                className="w-4 h-4 rounded text-[#FF5E36] focus:ring-[#FF5E36] border-2 border-[#18181B]"
              />
              <span className="font-display text-xs font-semibold text-[#18181B]">
                Aktifkan sekarang (tampilkan di dashboard member)
              </span>
            </label>

            <div className="flex gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 rounded-xl border-2 border-[#18181B] text-[#4B5563] font-display font-semibold text-xs hover:bg-[#FAF8F5] transition-all"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isPending && loadingAction === 'submit'}
                className="px-5 py-2 rounded-xl bg-[#FF5E36] text-white border-2 border-[#18181B] font-display font-bold text-xs hover:bg-[#E84B25] shadow-[2px_2px_0px_#18181B] active:translate-y-0.5 transition-all disabled:opacity-50"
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
        <div className="rounded-2xl border-2 border-dashed border-[#18181B]/30 bg-[#FAF8F5] p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-white border-2 border-[#18181B] flex items-center justify-center mx-auto mb-3 text-[#9CA3AF]">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
          </div>
          <p className="font-display font-bold text-[#18181B] text-sm mb-1">
            {search || filterActive !== 'all'
              ? 'Tidak ada pengumuman yang sesuai filter'
              : 'Belum ada pengumuman atau quiz'}
          </p>
          <p className="font-body text-xs text-[#4B5563] max-w-sm mx-auto">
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
                className={`rounded-2xl border-2 border-[#18181B] bg-white p-5 shadow-[3px_3px_0px_#18181B] flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#18181B] ${
                  item.is_active ? '' : 'opacity-70 bg-[#FAF8F5]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-display font-bold uppercase tracking-wider border-2 ${
                        item.is_active
                          ? 'bg-[#F0FDFA] text-[#0D9488] border-[#0D9488]'
                          : 'bg-[#FAF8F5] text-[#9CA3AF] border-[#18181B]/20'
                      }`}
                    >
                      {item.is_active ? '✓ Aktif' : '○ Non-Aktif'}
                    </span>
                    <span className="font-body text-[11px] text-[#4B5563]">
                      {new Date(item.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <h4 className="font-display font-extrabold text-base text-[#18181B] leading-snug">
                    {item.title}
                  </h4>

                  {item.description && (
                    <p className="font-body text-xs text-[#4B5563] leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  )}

                  <a
                    href={item.link_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-[#FF5E36] hover:underline break-all pt-1"
                  >
                    <span>🔗 {item.link_url}</span>
                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>

                {/* Actions bottom bar */}
                <div className="flex items-center justify-between border-t-2 border-[#18181B]/10 pt-3 text-xs">
                  <button
                    onClick={() => handleToggle(item)}
                    disabled={isToggling || isPending}
                    className={`font-display font-bold px-3 py-1 rounded-xl border-2 transition-all ${
                      item.is_active
                        ? 'border-[#18181B] text-[#4B5563] hover:bg-[#FFF1F2] hover:text-[#E11D48]'
                        : 'border-[#0D9488] text-[#0D9488] bg-[#F0FDFA] hover:bg-[#CCFBF1]'
                    }`}
                  >
                    {isToggling ? '...' : item.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => startEdit(item)}
                      className="px-3 py-1 rounded-xl border-2 border-[#18181B] text-[#18181B] hover:bg-[#FAF8F5] font-display font-bold transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeletingItem(item)}
                      className="px-3 py-1 rounded-xl border-2 border-[#E11D48] text-[#E11D48] hover:bg-[#FFF1F2] font-display font-bold transition-colors"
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
        <div className="fixed inset-0 z-50 bg-[#18181B]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-[6px_6px_0px_#18181B] border-2 border-[#18181B] space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF1F2] border-2 border-[#18181B] text-[#E11D48] flex items-center justify-center mx-auto shadow-[2px_2px_0px_#18181B]">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <div className="text-center">
              <h4 className="font-display font-extrabold text-[#18181B] text-base">Hapus Pengumuman?</h4>
              <p className="font-body text-xs text-[#4B5563] mt-1 leading-relaxed">
                Apakah Anda yakin ingin menghapus <strong>&ldquo;{deletingItem.title}&rdquo;</strong>? Pengumuman ini akan hilang dari dashboard member.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setDeletingItem(null)}
                className="flex-1 py-2.5 rounded-xl border-2 border-[#18181B] text-[#4B5563] font-display font-bold text-xs hover:bg-[#FAF8F5] transition-all"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                disabled={loadingAction === 'delete-' + deletingItem.id}
                className="flex-1 py-2.5 rounded-xl bg-[#E11D48] text-white border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] font-display font-bold text-xs hover:bg-[#BE123C] transition-all disabled:opacity-50"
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
