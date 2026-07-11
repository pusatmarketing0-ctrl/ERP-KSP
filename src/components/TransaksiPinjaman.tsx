import React, { useState, useEffect } from 'react';
import { Search, PlusCircle, HandCoins, Check, X, ArrowDownLeft, Calendar, ShieldAlert } from 'lucide-react';
import { KSPDatabase, formatIDR } from '../data/mockData';
import { Pinjaman, Anggota, JenisPinjaman } from '../types';

interface TransaksiPinjamanProps {
  currentRole: 'admin' | 'bendahara' | 'anggota';
  anggotaNama: string;
  onActivityLog: (action: string, details: string) => void;
  triggerToast: (msg: string, type: 'success' | 'info' | 'error') => void;
  triggerSweetAlert: (title: string, text: string, icon: 'success' | 'warning' | 'error', onConfirm?: () => void) => void;
}

export const TransaksiPinjaman: React.FC<TransaksiPinjamanProps> = ({
  currentRole,
  anggotaNama,
  onActivityLog,
  triggerToast,
  triggerSweetAlert
}) => {
  const isMember = currentRole === 'anggota';
  const anggotaList = KSPDatabase.getAnggota();
  const jenisList = KSPDatabase.getJenisPinjaman();

  const getPinjamanData = () => {
    const list = KSPDatabase.getPinjaman();
    if (isMember) {
      const activeAng = anggotaList.find(a => a.nama.toLowerCase() === anggotaNama.toLowerCase());
      return list.filter(p => p.anggotaId === activeAng?.id);
    }
    return list;
  };

  const [pinjamanList, setPinjamanList] = useState<Pinjaman[]>(getPinjamanData());
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Form states for Apply Loan
  const [formAnggotaId, setFormAnggotaId] = useState('');
  const [formJenisId, setFormJenisId] = useState('');
  const [formJumlah, setFormJumlah] = useState(10000000);
  const [formTenor, setFormTenor] = useState(12);

  const formatThousand = (num: number): string => {
    if (!num) return '';
    return new Intl.NumberFormat('id-ID').format(num);
  };

  const parseThousand = (val: string): number => {
    const clean = val.replace(/\D/g, '');
    return clean ? Number(clean) : 0;
  };

  // Auto Calculations states
  const [calcBunga, setCalcBunga] = useState(1.2);
  const [calcAngsuran, setCalcAngsuran] = useState(0);

  // Set default form values
  useEffect(() => {
    if (jenisList.length > 0) {
      const firstProduct = jenisList[0];
      setFormJenisId(firstProduct.id);
      setFormJumlah(firstProduct.minimal);
      setFormTenor(firstProduct.tenor);
      setCalcBunga(firstProduct.bunga);
    }
    if (isMember) {
      const activeAng = anggotaList.find(a => a.nama.toLowerCase() === anggotaNama.toLowerCase());
      setFormAnggotaId(activeAng?.id || '');
    } else if (anggotaList.length > 0) {
      setFormAnggotaId(anggotaList[0].id);
    }
  }, [showModal]);

  // Dynamic formula updates when form variables change
  useEffect(() => {
    const selectedProduct = jenisList.find(j => j.id === formJenisId);
    if (selectedProduct) {
      setCalcBunga(selectedProduct.bunga);
      
      // Installment calculation: (Principal/Tenor) + (Principal * monthly interest rate)
      const pokokBulanan = formJumlah / formTenor;
      const bungaBulanan = (formJumlah * selectedProduct.bunga) / 100;
      setCalcAngsuran(Math.round(pokokBulanan + bungaBulanan));
    }
  }, [formJenisId, formJumlah, formTenor]);

  const handleOpenCreate = () => {
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const selectedProduct = jenisList.find(j => j.id === formJenisId);
    const selectedAng = anggotaList.find(a => a.id === formAnggotaId);

    if (!selectedProduct || !selectedAng) {
      triggerToast('Pastikan produk dan anggota telah terpilih!', 'error');
      return;
    }

    if (formJumlah < selectedProduct.minimal || formJumlah > selectedProduct.maksimal) {
      triggerToast(`Jumlah pinjaman harus di antara ${formatIDR(selectedProduct.minimal)} - ${formatIDR(selectedProduct.maksimal)} untuk skema ini!`, 'error');
      return;
    }

    const nextTxNum = `TXP-2026-07-${String(KSPDatabase.getPinjaman().length + 1).padStart(3, '0')}`;
    const newPinjaman: Pinjaman = {
      id: `pin-${Date.now()}`,
      nomorPinjaman: nextTxNum,
      tanggal: new Date().toISOString().substring(0, 10),
      anggotaId: selectedAng.id,
      anggotaNama: selectedAng.nama,
      jenisPinjamanId: selectedProduct.id,
      jenisPinjamanNama: selectedProduct.nama,
      jumlah: formJumlah,
      tenor: formTenor,
      bunga: calcBunga,
      angsuranBulanan: calcAngsuran,
      jatuhTempo: new Date(new Date().setMonth(new Date().getMonth() + formTenor)).toISOString().substring(0, 10),
      status: isMember ? 'Pending' : 'Aktif', // Admin/treasurer automatically approves/disburses, Member is pending
      sisaPinjaman: formJumlah
    };

    // Save
    const dbPinjaman = KSPDatabase.getPinjaman();
    KSPDatabase.savePinjaman([newPinjaman, ...dbPinjaman]);

    if (!isMember) {
      // Disburse means money leaves the cooperative Cash Ledger!
      KSPDatabase.addKasEntry('Keluar', 'Penyaluran Pinjaman', formJumlah, `Pencairan ${selectedProduct.nama} untuk ${selectedAng.nama}`);
    } else {
      // Add pending approval
      const dbApprovals = KSPDatabase.getApprovals();
      const newAppr = {
        id: `appr-${Date.now()}`,
        jenisTransaksi: 'Pinjaman' as const,
        transaksiId: newPinjaman.id,
        anggotaNama: selectedAng.nama,
        nominal: formJumlah,
        tanggalDiajukan: new Date().toISOString().substring(0, 10),
        status: 'Pending' as const,
        keterangan: `Pengajuan ${selectedProduct.nama}`
      };
      KSPDatabase.saveApprovals([newAppr, ...dbApprovals]);
      KSPDatabase.createNotification(`Anggota ${selectedAng.nama} mengajukan pinjaman ${selectedProduct.nama} senilai ${formatIDR(formJumlah)}`, 'warning', 'admin');
    }

    onActivityLog(
      isMember ? 'Pengajuan Pinjaman' : 'Input Pinjaman',
      `${isMember ? 'Mengajukan' : 'Melakukan pencairan'} pinjaman ${selectedProduct.nama} oleh ${selectedAng.nama} senilai ${formatIDR(formJumlah)}`
    );

    // Refresh
    setPinjamanList(getPinjamanData());
    setShowModal(false);

    if (isMember) {
      triggerSweetAlert(
        'Pengajuan Terkirim!',
        `Aplikasi pengajuan kredit ${selectedProduct.nama} senilai ${formatIDR(formJumlah)} sukses diajukan. Status dapat dipantau di portal Anda.`,
        'success'
      );
    } else {
      triggerSweetAlert(
        'Dana Disalurkan!',
        `Kredit ${selectedProduct.nama} senilai ${formatIDR(formJumlah)} untuk ${selectedAng.nama} berhasil disetujui & dicairkan langsung dari Kas Koperasi.`,
        'success'
      );
    }
  };

  const filteredPinjaman = pinjamanList.filter(p =>
    p.anggotaNama.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.nomorPinjaman.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.jenisPinjamanNama.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-gray-800 tracking-tight flex items-center gap-1.5">
            <HandCoins className="w-5 h-5 text-emerald-600" />
            {isMember ? 'Daftar Pinjaman Saya' : 'Transaksi Penyaluran Pinjaman (Kredit)'}
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {isMember 
              ? 'Tinjau daftar cicilan, total pinjaman, sisa utang berjalan, dan waktu jatuh tempo Anda.'
              : 'Analisis permohonan kredit, salurkan dana, dan pantau jatuh tempo pinjaman luar berjalan.'}
          </p>
        </div>

        <button 
          onClick={handleOpenCreate}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs self-start"
          id="btn-tambah-pinjaman"
        >
          <PlusCircle className="w-4 h-4" />
          {isMember ? 'Ajukan Kredit Mandiri' : 'Input Penyaluran Kredit'}
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
          <Search className="w-4 h-4" />
        </span>
        <input 
          type="text" 
          placeholder="Cari berdasarkan nomor pinjaman, tipe kredit, atau nama anggota..." 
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
              <th className="py-3 px-4 font-bold">No. Kontrak</th>
              <th className="py-3 px-4 font-bold">Tanggal</th>
              {!isMember && <th className="py-3 px-4 font-bold">Anggota</th>}
              <th className="py-3 px-4 font-bold">Jenis Pinjaman</th>
              <th className="py-3 px-4 font-bold text-right">Plafon Utama</th>
              <th className="py-3 px-4 font-bold text-center">Tenor</th>
              <th className="py-3 px-4 font-bold text-right">Sisa Utang</th>
              <th className="py-3 px-4 font-bold text-right">Angsuran/Bln</th>
              <th className="py-3 px-4 font-bold text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-xs">
            {filteredPinjaman.length === 0 ? (
              <tr>
                <td colSpan={isMember ? 8 : 9} className="text-center py-12 text-gray-400 font-medium">
                  Belum ada catatan kontrak kredit aktif terdaftar.
                </td>
              </tr>
            ) : (
              filteredPinjaman.map((pin) => (
                <tr key={pin.id} className="hover:bg-gray-50/20 transition-colors">
                  <td className="py-3.5 px-4 font-bold font-mono text-gray-700">{pin.nomorPinjaman}</td>
                  <td className="py-3.5 px-4 font-mono text-gray-400">{pin.tanggal}</td>
                  {!isMember && <td className="py-3.5 px-4 font-bold text-gray-800">{pin.anggotaNama}</td>}
                  <td className="py-3.5 px-4 font-medium text-gray-700">{pin.jenisPinjamanNama}</td>
                  <td className="py-3.5 px-4 font-extrabold font-mono text-right text-gray-800">{formatIDR(pin.jumlah)}</td>
                  <td className="py-3.5 px-4 text-center font-bold font-mono">{pin.tenor} Bln</td>
                  <td className="py-3.5 px-4 font-extrabold font-mono text-right text-red-600">{formatIDR(pin.sisaPinjaman)}</td>
                  <td className="py-3.5 px-4 font-bold font-mono text-right text-blue-600">{formatIDR(pin.angsuranBulanan)}</td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`inline-block text-[9px] font-bold px-2.5 py-0.5 rounded-full ${
                      pin.status === 'Aktif'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : pin.status === 'Lunas'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : pin.status === 'Pending'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {pin.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* LOAN MODAL APPLICATION */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="bg-emerald-800 text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm tracking-tight">{isMember ? 'Ajukan Kredit Mandiri' : 'Input Penyaluran Kredit Baru'}</h3>
                <p className="text-[11px] text-emerald-200 mt-0.5">Analisis pinjaman dengan sistem bunga anuitas/flat otomatis.</p>
              </div>
              <button onClick={() => setShowModal(false)} className="text-white hover:text-emerald-200 p-1 rounded-lg hover:bg-emerald-700/50 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-4">
              
              {/* Member Selection */}
              {!isMember ? (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Anggota Penerima Kredit</label>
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
                  <p className="text-[10px] text-emerald-800 font-bold font-mono uppercase">Pemohon Kredit Terhubung</p>
                  <p className="text-xs font-bold text-emerald-950">
                    {anggotaList.find(a => a.nama.toLowerCase() === anggotaNama.toLowerCase())?.nama}
                  </p>
                  <p className="text-[10px] text-emerald-600 font-mono">
                    {anggotaList.find(a => a.nama.toLowerCase() === anggotaNama.toLowerCase())?.nomorAnggota}
                  </p>
                </div>
              )}

              {/* Loan Scheme Product Selection */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Skema Kredit Produk</label>
                <select 
                  value={formJenisId}
                  onChange={(e) => setFormJenisId(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold text-gray-700"
                >
                  {jenisList.map((jp) => (
                    <option key={jp.id} value={jp.id}>
                      {jp.nama} (Bunga: {jp.bunga}%)
                    </option>
                  ))}
                </select>
              </div>

              {/* Min Max parameters indicator */}
              {jenisList.find(j => j.id === formJenisId) && (
                <div className="bg-gray-50 border border-gray-100 p-3 rounded-xl text-[11px] text-gray-500 space-y-1">
                  <p className="font-bold uppercase font-mono text-[9px] text-gray-400">Parameter Plafon Skema Terpilih:</p>
                  <div className="flex justify-between">
                    <span>Minimal Pengajuan:</span>
                    <span className="font-bold text-gray-700 font-mono">{formatIDR(jenisList.find(j => j.id === formJenisId)!.minimal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Maksimal Plafon:</span>
                    <span className="font-bold text-emerald-600 font-mono">{formatIDR(jenisList.find(j => j.id === formJenisId)!.maksimal)}</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {/* Nominal Plafon */}
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Nominal Pengajuan Kredit</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-xs text-gray-400 font-bold">IDR</span>
                    <input 
                      type="text" 
                      inputMode="numeric"
                      required
                      value={formatThousand(formJumlah)}
                      onChange={(e) => setFormJumlah(parseThousand(e.target.value))}
                      className="w-full text-xs pl-12 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-extrabold font-mono text-gray-800"
                    />
                  </div>
                </div>

                {/* Tenor */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Tenor Cicilan (bulan)</label>
                  <select 
                    value={formTenor}
                    onChange={(e) => setFormTenor(Number(e.target.value))}
                    className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold"
                  >
                    {[6, 10, 12, 18, 24, 36].map((m) => (
                      <option key={m} value={m}>{m} Bulan</option>
                    ))}
                  </select>
                </div>

                {/* Suku Bunga display */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Suku Bunga (Flat)</label>
                  <div className="bg-gray-50 border border-gray-100 p-2.5 rounded-lg text-xs font-bold font-mono text-emerald-600">
                    {calcBunga}% / Bulan
                  </div>
                </div>
              </div>

              {/* Auto Calculated result box */}
              <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl space-y-1.5">
                <p className="text-[9px] font-bold text-emerald-800 uppercase font-mono tracking-wider">Simulasi Tagihan Angsuran Koperasi (Anuitas):</p>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-emerald-950">Angsuran Bulanan Pokok + Bunga:</span>
                  <span className="font-extrabold text-sm text-emerald-700 font-mono">{formatIDR(calcAngsuran)} / Bln</span>
                </div>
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
                  {isMember ? 'Ajukan Kredit' : 'Salurkan Dana'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
