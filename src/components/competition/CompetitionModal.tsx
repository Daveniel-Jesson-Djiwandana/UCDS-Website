'use client';

import { useState, useTransition, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import { createCompetition, updateCompetition } from '@/app/competition/actions';
import type { Competition, CompetitionStatus } from '@/lib/types';

interface CompetitionModalProps {
  isOpen: boolean;
  onClose: () => void;
  editData?: Competition | null;
}

const STATUS_OPTIONS: { value: CompetitionStatus; label: string }[] = [
  { value: 'upcoming', label: 'Akan Datang' },
  { value: 'ongoing',  label: 'Sedang Berlangsung'  },
  { value: 'closed',   label: 'Pendaftaran Ditutup'   },
  { value: 'past',     label: 'Selesai'     },
];

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  date_start: '',
  date_end: '',
  location: '',
  description: '',
  reg_link: '',
  reg_open_date: '',
  reg_deadline: '',
  category: 'BP Debate',
  status: 'upcoming' as CompetitionStatus,
  poster_url: '',
};

function InputField({
  label, id, type = 'text', value, onChange, required = false, placeholder,
}: {
  label: string; id: string; type?: string; value: string;
  onChange: (v: string) => void; required?: boolean; placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="font-display font-bold text-sm text-[#18181B] block">
        {label}{required && <span className="text-[#FF5E36] ml-0.5">*</span>}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#E5E0D8] bg-[#FAF8F5] text-[#18181B] font-body text-sm placeholder:text-[#9CA3AF] transition-colors focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10"
      />
    </div>
  );
}

export default function CompetitionModal({ isOpen, onClose, editData }: CompetitionModalProps) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isEditing = !!editData;

  // Populate form when editing
  useEffect(() => {
    if (editData) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm({
        title: editData.title,
        subtitle: editData.subtitle ?? '',
        date_start: editData.date_start,
        date_end: editData.date_end ?? '',
        location: editData.location ?? '',
        description: editData.description ?? '',
        reg_link: editData.reg_link ?? '',
        reg_open_date: editData.reg_open_date ?? '',
        reg_deadline: editData.reg_deadline ?? '',
        category: editData.category,
        status: editData.status,
        poster_url: editData.poster_url ?? '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError(null);
  }, [editData, isOpen]);

  function field(key: keyof typeof EMPTY_FORM) {
    return (v: string) => setForm(prev => ({ ...prev, [key]: v }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const payload = {
      title: form.title,
      subtitle: form.subtitle || null,
      date_start: form.date_start,
      date_end: form.date_end || null,
      location: form.location || null,
      description: form.description || null,
      reg_link: form.reg_link || null,
      reg_open_date: form.reg_open_date || null,
      reg_deadline: form.reg_deadline || null,
      category: form.category,
      status: form.status,
      // Only send poster_url when it's used, so saving still works before the
      // poster_url column migration (scripts/migration-fase7-poster-url.sql) is run.
      ...(form.poster_url || editData?.poster_url
        ? { poster_url: form.poster_url.trim() || null }
        : {}),
    };

    startTransition(async () => {
      const result = isEditing
        ? await updateCompetition(editData!.id, payload)
        : await createCompetition(payload);

      if (result.success) {
        onClose();
      } else {
        setError(result.error ?? 'Terjadi kesalahan. Silakan coba lagi.');
      }
    });
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Kompetisi' : 'Tambah Kompetisi'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="px-4 py-3 rounded-2xl bg-red-50 border-2 border-red-200 text-red-700 font-body text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <InputField label="Nama Event" id="comp-title" value={form.title} onChange={field('title')} required placeholder="Contoh: NUDC 2025" />
          </div>
          <div className="sm:col-span-2">
            <InputField label="Subtitle" id="comp-subtitle" value={form.subtitle} onChange={field('subtitle')} placeholder="Contoh: National University Debating Championship" />
          </div>

          <InputField label="Tanggal Mulai (Hari-H)" id="comp-date-start" type="date" value={form.date_start} onChange={field('date_start')} required />
          <InputField label="Tanggal Selesai (Hari-H)" id="comp-date-end" type="date" value={form.date_end} onChange={field('date_end')} />
          <InputField label="Lokasi" id="comp-location" value={form.location} onChange={field('location')} placeholder="Contoh: Universitas Indonesia, Jakarta" />
          <InputField label="Kategori" id="comp-category" value={form.category} onChange={field('category')} placeholder="Contoh: BP Debate" />
          <InputField label="Link Pendaftaran" id="comp-reg-link" value={form.reg_link} onChange={field('reg_link')} placeholder="https://..." />
          <InputField label="Mulai Registrasi" id="comp-reg-open" type="date" value={form.reg_open_date} onChange={field('reg_open_date')} />
          <InputField label="Deadline Pendaftaran" id="comp-reg-deadline" type="date" value={form.reg_deadline} onChange={field('reg_deadline')} />
          <div className="sm:col-span-2 space-y-1.5">
            <InputField label="Poster (link gambar)" id="comp-poster" value={form.poster_url} onChange={field('poster_url')} placeholder="/posters/nama-event.jpg atau https://…" />
            <p className="font-body text-xs text-[#9CA3AF]">
              Pakai file JPG/PNG (bukan PDF). Taruh di folder <code>public/posters/</code> lalu isi <code>/posters/nama-file.jpg</code>, atau tempel link gambar langsung.
            </p>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label htmlFor="comp-desc" className="font-display font-bold text-sm text-[#18181B] block">Deskripsi</label>
          <textarea
            id="comp-desc"
            rows={4}
            value={form.description}
            onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Informasi lengkap tentang kompetisi ini..."
            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#E5E0D8] bg-[#FAF8F5] text-[#18181B] font-body text-sm placeholder:text-[#9CA3AF] transition-colors focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 resize-none"
          />
        </div>

        {/* Status */}
        <div className="space-y-1.5">
          <label className="font-display font-bold text-sm text-[#18181B] block">Status</label>
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setForm(prev => ({ ...prev, status: opt.value }))}
                className={`px-3.5 py-1.5 rounded-full text-xs font-display font-bold transition-all duration-200 border-2 ${
                  form.status === opt.value
                    ? 'bg-[#18181B] text-white border-[#18181B]'
                    : 'bg-[#FAF8F5] text-[#4B5563] border-[#E5E0D8] hover:border-[#18181B]/30 hover:text-[#18181B]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-full border-2 border-[#E5E0D8] text-[#4B5563] hover:text-[#18181B] hover:border-[#18181B]/30 font-display font-bold text-sm transition-all duration-200"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="flex-1 py-3 rounded-full bg-[#18181B] hover:bg-[#FF5E36] text-white font-display font-bold text-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 disabled:opacity-60 disabled:pointer-events-none"
          >
            {isPending
              ? (isEditing ? 'Menyimpan…' : 'Menambahkan…')
              : (isEditing ? 'Simpan Perubahan' : 'Tambah Kompetisi')}
          </button>
        </div>
      </form>
    </Modal>
  );
}
