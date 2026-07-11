import React, { useState } from 'react';
import { Search, PlusCircle, Edit2, Trash2, Check, X, ShieldAlert, Award, TrendingUp } from 'lucide-react';
import { KSPDatabase, formatIDR } from '../data/mockData';
import { JenisPinjaman } from '../types';

interface MasterPinjamanProps {
  onActivityLog: (action: string, details: string) => void;
  triggerToast: (msg: string, type: 'success' | 'info' | 'error') => void;
  triggerSweetAlert: (title: string, text: string, icon: 'success' | 'warning' | 'error', onConfirm?: () => void) => void;
}

export const MasterPinjaman: React.FC<MasterPinjamanProps> = ({ 
  onActivityLog, 
  triggerToast, 
  triggerSweetAlert 
}) => {
  const [jenisList, setJenisList] = useState<JenisPinjaman[]>(KSPDatabase.getJenisPinjaman());
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formKode, setFormKode] = useState('');
  const [formNama, setFormNama] = useState('');
  const [formBunga, setFormBunga] = useState(1.2);
  const [formTenor, setFormTenor] = useState(12);
  const [formMin, setFormMin] = useState(5000000);
  const [formMax, setFormMax] = useState(100000000);

  const formatThousand = (num: number): string => {
    if (!num) return '';
    return new Intl.NumberFormat('id-ID').format(num);
  };

  const parseThousand = (val: string): number => {
    const clean = val.replace(/\D/g, '');
    return clean ? Number(clean) : 0;
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormKode('PJM-');
    setFormNama('');
    setFormBunga(1.5);
    setFormTenor(12);
    setFormMin(1000000);
    setFormMax(50000000);
    setShowModal(true);
  };

  const handleOpenEdit = (jp: JenisPinjaman) => {
    setEditingId(jp.id);
    setFormKode(jp.kode);
    setFormNama(jp.nama);
    setFormBunga(jp.bunga);
    setFormTenor(jp.tenor);
    setFormMin(jp.minimal);
    setFormMax(jp.maksimal);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formNama.trim() || !formKode.trim()) {
      triggerToast('Kode & Nama produk pinjaman wajib diisi!', 'error');
      return;
    }
    if (formMin < 0 || formMax < 0 || formBunga < 0 || formTenor <= 0) {
      triggerToast('Nominal dan bunga tidak boleh bernilai negatif!', 'error');
      return;
    }
    if (formMax < formMin) {
      triggerToast('Maksimal pinjaman tidak boleh lebih kecil dari minimal!', 'error');
      return;
    }

    if (editingId) {
      const updated = jenisList.map(j => {
        if (j.id === editingId) {
          return {
            ...j,
            kode: formKode,
            nama: formNama,
            bunga: formBunga,
            tenor: formTenor,
            minimal: formMin,
            maksimal: formMax
          };
        }
        return j;
      });
      KSPDatabase.saveJenisPinjaman(updated);
      setJenisList(updated);
      setShowModal(false);
      onActivityLog('Edit Jenis Pinjaman', `Mengubah setting pinjaman ${formNama}`);
      triggerToast(`Produk ${formNama} berhasil diperbarui!`, 'success');
    } else {
      const newProduct: JenisPinjaman = {
        id: `jp-${Date.now()}`,
        kode: formKode.toUpperCase(),
        nama: formNama,
        bunga: formBunga,
        tenor: formTenor,
        minimal: formMin,
        maksimal: formMax
      };

      const updated = [...jenisList, newProduct];
      KSPDatabase.saveJenisPinjaman(updated);
      setJenisList(updated);
      setShowModal(false);
      onActivityLog('Create Jenis Pinjaman', `Menambah produk pinjaman baru: ${formNama}`);
      triggerSweetAlert('Produk Baru Aktif!', `Pinjaman ${formNama} sekarang siap disalurkan ke anggota.`, 'success');
    }
  };

  const handleDelete = (id: string, nama: string) => {
    triggerSweetAlert(
      'Hapus Produk Pinjaman?',
      `Apakah Anda yakin ingin menghapus katalog pinjaman ${nama}? Anggota tidak akan bisa lagi mengajukan produk ini.`,
      'warning',
      () => {
        const filtered = jenisList.filter(j => j.id !== id);
        KSPDatabase.saveJenisPinjaman(filtered);
        setJenisList(filtered);
        onActivityLog('Hapus Jenis Pinjaman', `Menghapus produk pinjaman ${nama}`);
        triggerToast(`Produk ${nama} berhasil dihapus`, 'success');
      }
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
      
      {/* Title & Add Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-gray-800 tracking-tight flex items-center gap-1.5">
            <Award className="w-5 h-5 text-emerald-600" />
            Katalog Produk Pinjaman (Kredit Koperasi)
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">Kelola penentuan suku bunga, durasi tenor, serta ambang batas minimal/maksimal pinjaman anggota.</p>
        </div>
        
        <button 
          onClick={handleOpenCreate}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs self-start"
          id="btn-tambah-pinjaman-prod"
        >
          <PlusCircle className="w-4 h-4" />
          Tambah Skema Pinjaman
        </button>
      </div>

      {/* Catalog Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {jenisList.map((jp) => (
          <div key={jp.id} className="bg-gray-50 border border-gray-100 rounded-2xl p-5 flex flex-col justify-between hover:border-emerald-300 hover:bg-emerald-50/10 transition-all group shadow-2xs">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded font-mono uppercase">
                  {jp.kode}
                </span>
                <span className="text-emerald-600 font-bold text-xs flex items-center gap-0.5 font-mono">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {jp.bunga}% / bln
                </span>
              </div>

              <div>
                <h3 className="font-bold text-sm text-gray-800 group-hover:text-emerald-700 transition-colors">{jp.nama}</h3>
                <p className="text-[10px] text-gray-400 font-medium font-mono mt-0.5">Rekomendasi Tenor Default: {jp.tenor} Bulan</p>
              </div>

              {/* Min Max visual bar */}
              <div className="bg-white p-3 rounded-xl border border-gray-100 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-400 font-medium">Minimal Pengajuan:</span>
                  <span className="font-bold font-mono text-gray-700">{formatIDR(jp.minimal)}</span>
                </div>
                <div className="flex justify-between border-t border-gray-50 pt-1.5">
                  <span className="text-gray-400 font-medium">Maksimal Plafon:</span>
                  <span className="font-bold font-mono text-emerald-600">{formatIDR(jp.maksimal)}</span>
                </div>
              </div>
            </div>

            {/* Actions for Products */}
            <div className="flex justify-end gap-1.5 mt-5 pt-3 border-t border-gray-100">
              <button 
                onClick={() => handleOpenEdit(jp)}
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-800 px-3 py-1.5 rounded-lg hover:bg-emerald-50 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" />
                Edit Skema
              </button>
              <button 
                onClick={() => handleDelete(jp.id, jp.nama)}
                className="text-xs font-semibold text-red-600 hover:text-red-800 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* CREATE & EDIT SCHEME MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-md overflow-hidden flex flex-col">
            
            {/* Header */}
            <div className="bg-emerald-800 text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm tracking-tight">{editingId ? 'Edit Skema Kredit Koperasi' : 'Tambah Skema Kredit Baru'}</h3>
                <p className="text-[11px] text-emerald-200 mt-0.5">Sesuaikan parameter plafon finansial dan suku bunga.</p>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="text-white hover:text-emerald-200 p-1 rounded-lg hover:bg-emerald-700/50 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="p-6 space-y-4">
              
              {/* Kode */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Kode Produk Pinjaman</label>
                <input 
                  type="text" 
                  required
                  placeholder="Contoh: PJM-UMK"
                  value={formKode}
                  onChange={(e) => setFormKode(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold font-mono"
                />
              </div>

              {/* Nama */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Nama Produk Pinjaman</label>
                <input 
                  type="text" 
                  required
                  placeholder="Contoh: Pinjaman KUR Mikro"
                  value={formNama}
                  onChange={(e) => setFormNama(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Bunga */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Suku Bunga (% per bulan)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    required
                    value={formBunga}
                    onChange={(e) => setFormBunga(Number(e.target.value))}
                    className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold font-mono"
                  />
                </div>

                {/* Tenor */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Tenor Default (bulan)</label>
                  <input 
                    type="number" 
                    required
                    value={formTenor}
                    onChange={(e) => setFormTenor(Number(e.target.value))}
                    className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Minimal */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Minimal Pengajuan</label>
                  <input 
                    type="text" 
                    inputMode="numeric"
                    required
                    value={formatThousand(formMin)}
                    onChange={(e) => setFormMin(parseThousand(e.target.value))}
                    className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold font-mono"
                  />
                </div>

                {/* Maksimal */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Maksimal Plafon</label>
                  <input 
                    type="text" 
                    inputMode="numeric"
                    required
                    value={formatThousand(formMax)}
                    onChange={(e) => setFormMax(parseThousand(e.target.value))}
                    className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold font-mono"
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold rounded-lg transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Check className="w-4 h-4" />
                  Simpan Produk
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
