import React, { useState } from 'react';
import { Search, PlusCircle, Coins, Check, X, ArrowDownLeft, ArrowUpRight, Download, Calendar } from 'lucide-react';
import { KSPDatabase, formatIDR } from '../data/mockData';
import { Simpanan, Anggota } from '../types';

interface TransaksiSimpananProps {
  currentRole: 'admin' | 'bendahara' | 'anggota';
  anggotaNama: string; // Used to filter if Member Role is active
  onActivityLog: (action: string, details: string) => void;
  triggerToast: (msg: string, type: 'success' | 'info' | 'error') => void;
  triggerSweetAlert: (title: string, text: string, icon: 'success' | 'warning' | 'error', onConfirm?: () => void) => void;
}

export const TransaksiSimpanan: React.FC<TransaksiSimpananProps> = ({
  currentRole,
  anggotaNama,
  onActivityLog,
  triggerToast,
  triggerSweetAlert
}) => {
  const isMember = currentRole === 'anggota';
  const anggotaList = KSPDatabase.getAnggota();

  const getSimpananData = () => {
    const list = KSPDatabase.getSimpanan();
    if (isMember) {
      const activeAng = anggotaList.find(a => a.nama.toLowerCase() === anggotaNama.toLowerCase());
      return list.filter(s => s.anggotaId === activeAng?.id);
    }
    return list;
  };

  const [simpananList, setSimpananList] = useState<Simpanan[]>(getSimpananData());
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Form states
  const [formAnggotaId, setFormAnggotaId] = useState('');
  const [formJenis, setFormJenis] = useState<'Pokok' | 'Wajib' | 'Sukarela'>('Sukarela');
  const [formNominal, setFormNominal] = useState(100000);
  const [formKeterangan, setFormKeterangan] = useState('');

  const formatThousand = (num: number): string => {
    if (!num) return '';
    return new Intl.NumberFormat('id-ID').format(num);
  };

  const parseThousand = (val: string): number => {
    const clean = val.replace(/\D/g, '');
    return clean ? Number(clean) : 0;
  };

  const handleOpenCreate = () => {
    // If member, pre-select themselves
    if (isMember) {
      const activeAng = anggotaList.find(a => a.nama.toLowerCase() === anggotaNama.toLowerCase());
      setFormAnggotaId(activeAng?.id || '');
    } else {
      setFormAnggotaId(anggotaList[0]?.id || '');
    }
    setFormNominal(100000);
    setFormJenis('Sukarela');
    setFormKeterangan('');
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (formNominal <= 0) {
      triggerToast('Nominal setoran harus lebih besar dari 0!', 'error');
      return;
    }

    const selectedAng = anggotaList.find(a => a.id === formAnggotaId);
    if (!selectedAng) {
      triggerToast('Pilih anggota terlebih dahulu!', 'error');
      return;
    }

    const nextTxNum = `TXS-2026-07-${String(KSPDatabase.getSimpanan().length + 1).padStart(3, '0')}`;
    const newSimpanan: Simpanan = {
      id: `simp-${Date.now()}`,
      nomorTransaksi: nextTxNum,
      tanggal: new Date().toISOString().substring(0, 10),
      anggotaId: selectedAng.id,
      anggotaNama: selectedAng.nama,
      jenisSimpanan: formJenis,
      nominal: formNominal,
      keterangan: formKeterangan || `Penyetoran ${formJenis} oleh ${selectedAng.nama}`,
      status: isMember ? 'Pending' : 'Disetujui' // Admin & Bendahara auto approve, Member is pending approval
    };

    // Save to Database
    const dbSimpanan = KSPDatabase.getSimpanan();
    const updated = [newSimpanan, ...dbSimpanan];
    KSPDatabase.saveSimpanan(updated);

    // If auto approved (admin / bendahara), update cash flow!
    if (!isMember) {
      KSPDatabase.addKasEntry('Masuk', 'Simpanan', formNominal, `Menerima setoran ${formJenis} dari ${selectedAng.nama}`);
    } else {
      // Create pending approval object
      const dbApprovals = KSPDatabase.getApprovals();
      const newAppr = {
        id: `appr-${Date.now()}`,
        jenisTransaksi: 'Simpanan' as const,
        transaksiId: newSimpanan.id,
        anggotaNama: selectedAng.nama,
        nominal: formNominal,
        tanggalDiajukan: new Date().toISOString().substring(0, 10),
        status: 'Pending' as const,
        keterangan: `Menabung Sukarela via Portal Mandiri`
      };
      KSPDatabase.saveApprovals([newAppr, ...dbApprovals]);
      KSPDatabase.createNotification(`Anggota ${selectedAng.nama} mengajukan tabungan Sukarela senilai ${formatIDR(formNominal)}`, 'info', 'bendahara');
    }

    onActivityLog(
      isMember ? 'Pengajuan Simpanan' : 'Input Simpanan', 
      `${isMember ? 'Mengajukan' : 'Mencatat'} setoran simpanan ${formJenis} ${selectedAng.nama} sejumlah ${formatIDR(formNominal)}`
    );

    // Refresh state
    setSimpananList(getSimpananData());
    setShowModal(false);

    if (isMember) {
      triggerSweetAlert(
        'Pengajuan Terkirim!',
        `Pengajuan setoran ${formJenis} senilai ${formatIDR(formNominal)} telah terkirim. Silakan lakukan transfer dan tunggu verifikasi bendahara.`,
        'success'
      );
    } else {
      triggerSweetAlert(
        'Setoran Berhasil!',
        `Setoran ${formJenis} untuk ${selectedAng.nama} sejumlah ${formatIDR(formNominal)} telah berhasil dibukukan ke kas koperasi.`,
        'success'
      );
    }
  };

  const filteredSimpanan = simpananList.filter(s =>
    s.anggotaNama.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.nomorTransaksi.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.jenisSimpanan.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-gray-800 tracking-tight flex items-center gap-1.5">
            <Coins className="w-5 h-5 text-emerald-600" />
            {isMember ? 'Riwayat Simpanan Saya' : 'Transaksi Penyetoran Simpanan'}
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {isMember 
              ? 'Daftar rincian setoran Simpanan Pokok, Wajib, dan Sukarela Anda yang telah dibukukan.' 
              : 'Verifikasi, cari, dan input setoran tabungan harian/bulanan anggota secara real-time.'}
          </p>
        </div>

        <button 
          onClick={handleOpenCreate}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs self-start"
          id="btn-tambah-simpanan"
        >
          <PlusCircle className="w-4 h-4" />
          {isMember ? 'Setor Simpanan Mandiri' : 'Input Setoran Baru'}
        </button>
      </div>

      {/* Filter Row */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
          <Search className="w-4 h-4" />
        </span>
        <input 
          type="text" 
          placeholder="Cari berdasarkan nomor transaksi, jenis simpanan, atau nama anggota..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full text-xs pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-100 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400 font-medium"
        />
      </div>

      {/* Table Data */}
      <div className="overflow-x-auto border border-gray-100 rounded-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-[10px] uppercase font-mono tracking-wider">
              <th className="py-3 px-4 font-bold">No. Transaksi</th>
              <th className="py-3 px-4 font-bold">Tanggal</th>
              {!isMember && <th className="py-3 px-4 font-bold">Anggota</th>}
              <th className="py-3 px-4 font-bold">Jenis Simpanan</th>
              <th className="py-3 px-4 font-bold text-right">Nominal</th>
              <th className="py-3 px-4 font-bold">Keterangan</th>
              <th className="py-3 px-4 font-bold text-center">Status Buku</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-xs">
            {filteredSimpanan.length === 0 ? (
              <tr>
                <td colSpan={isMember ? 6 : 7} className="text-center py-12 text-gray-400 font-medium">
                  Belum ada catatan setoran tabungan terdaftar.
                </td>
              </tr>
            ) : (
              filteredSimpanan.map((simp) => (
                <tr key={simp.id} className="hover:bg-gray-50/20 transition-colors">
                  <td className="py-3.5 px-4 font-bold font-mono text-gray-700">{simp.nomorTransaksi}</td>
                  <td className="py-3.5 px-4 font-mono text-gray-400">{simp.tanggal}</td>
                  {!isMember && <td className="py-3.5 px-4 font-bold text-gray-800">{simp.anggotaNama}</td>}
                  <td className="py-3.5 px-4 font-semibold text-gray-700">{simp.jenisSimpanan}</td>
                  <td className="py-3.5 px-4 font-extrabold font-mono text-right text-emerald-600">{formatIDR(simp.nominal)}</td>
                  <td className="py-3.5 px-4 text-gray-400 max-w-xs truncate">{simp.keterangan}</td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`inline-block text-[9px] font-bold px-2.5 py-0.5 rounded-full ${
                      simp.status === 'Disetujui'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : simp.status === 'Pending'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {simp.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* INPUT MODAL FORM */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-md overflow-hidden flex flex-col">
            
            {/* Header */}
            <div className="bg-emerald-800 text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm tracking-tight">{isMember ? 'Ajukan Setoran Mandiri' : 'Input Penerimaan Setoran'}</h3>
                <p className="text-[11px] text-emerald-200 mt-0.5">Penambahan saldo simpanan buku tabungan anggota KSP.</p>
              </div>
              <button onClick={() => setShowModal(false)} className="text-white hover:text-emerald-200 p-1 rounded-lg hover:bg-emerald-700/50 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="p-6 space-y-4">
              
              {/* Selected Anggota */}
              {!isMember ? (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Anggota Penyetor</label>
                  <select 
                    value={formAnggotaId}
                    onChange={(e) => setFormAnggotaId(e.target.value)}
                    className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-semibold text-gray-700"
                  >
                    {anggotaList.map((ang) => (
                      <option key={ang.id} value={ang.id}>
                        {ang.nama} ({ang.nomorAnggota})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 space-y-1">
                  <p className="text-[10px] text-emerald-800 font-bold font-mono uppercase">Identitas Penyetor Terhubung</p>
                  <p className="text-xs font-bold text-emerald-950">
                    {anggotaList.find(a => a.nama.toLowerCase() === anggotaNama.toLowerCase())?.nama}
                  </p>
                  <p className="text-[10px] text-emerald-600 font-mono">
                    {anggotaList.find(a => a.nama.toLowerCase() === anggotaNama.toLowerCase())?.nomorAnggota}
                  </p>
                </div>
              )}

              {/* Jenis Simpanan */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Kategori Tabungan</label>
                <select 
                  value={formJenis}
                  onChange={(e) => setFormJenis(e.target.value as any)}
                  className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold"
                >
                  <option value="Sukarela">Sukarela (Bebas Setor & Tarik)</option>
                  <option value="Wajib">Wajib (Kewajiban Bulanan Rp200.000)</option>
                  <option value="Pokok">Pokok (Registrasi Awal Anggota)</option>
                </select>
              </div>

              {/* Nominal */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Jumlah Setoran</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-xs text-gray-400 font-bold">IDR</span>
                  <input 
                    type="text" 
                    inputMode="numeric"
                    required
                    value={formatThousand(formNominal)}
                    onChange={(e) => setFormNominal(parseThousand(e.target.value))}
                    className="w-full text-xs pl-12 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-extrabold font-mono text-emerald-600"
                  />
                </div>
              </div>

              {/* Keterangan */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Catatan / Keterangan</label>
                <input 
                  type="text" 
                  placeholder="Masukkan keterangan pendukung..."
                  value={formKeterangan}
                  onChange={(e) => setFormKeterangan(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium text-gray-700"
                />
              </div>

              {/* Action buttons */}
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
                  {isMember ? 'Ajukan Sekarang' : 'Terima Setoran'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
