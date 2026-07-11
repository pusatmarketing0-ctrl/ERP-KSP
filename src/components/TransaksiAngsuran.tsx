import React, { useState } from 'react';
import { Search, PlusCircle, Check, X, ShieldAlert, CreditCard, Sparkles, Receipt } from 'lucide-react';
import { KSPDatabase, formatIDR } from '../data/mockData';
import { Angsuran, Pinjaman } from '../types';

interface TransaksiAngsuranProps {
  currentRole: 'admin' | 'bendahara' | 'anggota';
  anggotaNama: string;
  onActivityLog: (action: string, details: string) => void;
  triggerToast: (msg: string, type: 'success' | 'info' | 'error') => void;
  triggerSweetAlert: (title: string, text: string, icon: 'success' | 'warning' | 'error', onConfirm?: () => void) => void;
}

export const TransaksiAngsuran: React.FC<TransaksiAngsuranProps> = ({
  currentRole,
  anggotaNama,
  onActivityLog,
  triggerToast,
  triggerSweetAlert
}) => {
  const isMember = currentRole === 'anggota';
  const pinjamanList = KSPDatabase.getPinjaman().filter(p => p.status === 'Aktif');

  const getAngsuranData = () => {
    const list = KSPDatabase.getAngsuran();
    if (isMember) {
      return list.filter(a => a.anggotaNama.toLowerCase() === anggotaNama.toLowerCase());
    }
    return list;
  };

  const [angsuranList, setAngsuranList] = useState<Angsuran[]>(getAngsuranData());
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Form states
  const [formPinjamanId, setFormPinjamanId] = useState('');
  const [formDenda, setFormDenda] = useState(0); // Optional input late fee (denda)
  const [formNominal, setFormNominal] = useState(0);

  const formatThousand = (num: number): string => {
    if (!num) return '';
    return new Intl.NumberFormat('id-ID').format(num);
  };

  const parseThousand = (val: string): number => {
    const clean = val.replace(/\D/g, '');
    return clean ? Number(clean) : 0;
  };

  const handleOpenCreate = () => {
    const activeLoans = isMember 
      ? pinjamanList.filter(p => p.anggotaNama.toLowerCase() === anggotaNama.toLowerCase())
      : pinjamanList;

    if (activeLoans.length === 0) {
      triggerSweetAlert('Tidak Ada Pinjaman', 'Anda tidak memiliki kontrak pinjaman aktif untuk dicicil.', 'info');
      return;
    }

    const firstL = activeLoans[0];
    setFormPinjamanId(firstL.id);
    setFormNominal(firstL.angsuranBulanan);
    setFormDenda(0);
    setShowModal(true);
  };

  const handleSelectPinjaman = (id: string) => {
    setFormPinjamanId(id);
    const selectedL = pinjamanList.find(p => p.id === id);
    if (selectedL) {
      setFormNominal(selectedL.angsuranBulanan);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const selectedL = pinjamanList.find(p => p.id === formPinjamanId);
    if (!selectedL) {
      triggerToast('Pilih kontrak pinjaman terlebih dahulu!', 'error');
      return;
    }

    if (formNominal <= 0) {
      triggerToast('Nominal angsuran harus bernilai positif!', 'error');
      return;
    }

    // 1. Calculate remaining debt (Sisa Pinjaman)
    // Decrement only by principal portion, but to keep simulation simple and satisfying:
    // Sisa Pinjaman decreases by (formNominal - denda), capped at 0.
    // Let's deduce the principal portion of payment = formNominal - (selectedL.jumlah * selectedL.bunga / 100)
    const interestPortion = Math.round((selectedL.jumlah * selectedL.bunga) / 100);
    const principalPortion = Math.max(0, formNominal - interestPortion);
    
    const originalSisa = selectedL.sisaPinjaman;
    const newSisa = Math.max(0, originalSisa - principalPortion);

    // 2. Add Angsuran record
    const nextTxNum = `ANG-2026-07-${String(KSPDatabase.getAngsuran().length + 1).padStart(3, '0')}`;
    const newAngsuran: Angsuran = {
      id: `ang-pay-${Date.now()}`,
      nomorAngsuran: nextTxNum,
      tanggal: new Date().toISOString().substring(0, 10),
      pinjamanId: selectedL.id,
      anggotaNama: selectedL.anggotaNama,
      nominal: formNominal,
      denda: formDenda,
      sisa: newSisa,
      status: 'Lunas'
    };

    // Save angsuran list
    const dbAngsuran = KSPDatabase.getAngsuran();
    KSPDatabase.saveAngsuran([newAngsuran, ...dbAngsuran]);

    // 3. Update the Parent Pinjaman record
    const allLoans = KSPDatabase.getPinjaman();
    const updatedLoans = allLoans.map(p => {
      if (p.id === selectedL.id) {
        return {
          ...p,
          sisaPinjaman: newSisa,
          status: newSisa <= 0 ? ('Lunas' as const) : ('Aktif' as const)
        };
      }
      return p;
    });
    KSPDatabase.savePinjaman(updatedLoans);

    // 4. Update Cash Ledger (Kas)
    const totalReceived = formNominal + formDenda;
    KSPDatabase.addKasEntry(
      'Masuk', 
      'Angsuran', 
      totalReceived, 
      `Terima angsuran ${selectedL.nomorPinjaman} dari ${selectedL.anggotaNama} (Pokok/Bunga: ${formatIDR(formNominal)}, Denda: ${formatIDR(formDenda)})`
    );

    // If denda paid, also notify
    if (formDenda > 0) {
      KSPDatabase.addKasEntry('Masuk', 'Pendapatan Denda', formDenda, `Penerimaan denda keterlambatan dari ${selectedL.anggotaNama}`);
    }

    onActivityLog(
      'Pembayaran Angsuran',
      `Mencatat setoran cicilan untuk ${selectedL.anggotaNama} senilai ${formatIDR(totalReceived)}`
    );

    // Reset states
    setAngsuranList(getAngsuranData());
    setShowModal(false);

    triggerSweetAlert(
      'Pembayaran Sukses!',
      `Angsuran senilai ${formatIDR(formNominal)} ${formDenda > 0 ? `dan Denda ${formatIDR(formDenda)}` : ''} untuk kontrak ${selectedL.nomorPinjaman} berhasil diverifikasi. Sisa utang: ${formatIDR(newSisa)}.`,
      'success'
    );
  };

  const filteredAngsuran = angsuranList.filter(a =>
    a.anggotaNama.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.nomorAngsuran.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-gray-800 tracking-tight flex items-center gap-1.5">
            <Receipt className="w-5 h-5 text-emerald-600" />
            {isMember ? 'Riwayat Pembayaran Angsuran Saya' : 'Transaksi Pembayaran Angsuran Anggota'}
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {isMember
              ? 'Tinjau histori angsuran cicilan pinjaman Anda lengkap dengan denda atau sisa pokok.'
              : 'Verifikasi setoran cicilan bulanan, hitung bunga serta denda keterlambatan secara otomatis.'}
          </p>
        </div>

        <button 
          onClick={handleOpenCreate}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs self-start"
          id="btn-bayar-angsuran"
        >
          <CreditCard className="w-4 h-4" />
          {isMember ? 'Bayar Angsuran Mandiri' : 'Input Pembayaran Angsuran'}
        </button>
      </div>

      {/* Filter Row */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
          <Search className="w-4 h-4" />
        </span>
        <input 
          type="text" 
          placeholder="Cari berdasarkan nomor kuitansi angsuran atau nama anggota..." 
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
              <th className="py-3 px-4 font-bold">Kuitansi No.</th>
              <th className="py-3 px-4 font-bold">Tanggal Bayar</th>
              <th className="py-3 px-4 font-bold">Anggota</th>
              <th className="py-3 px-4 font-bold text-right">Nominal Pokok + Bunga</th>
              <th className="py-3 px-4 font-bold text-right">Denda Terlambat</th>
              <th className="py-3 px-4 font-bold text-right">Sisa Pokok Kredit</th>
              <th className="py-3 px-4 font-bold text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-xs">
            {filteredAngsuran.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-12 text-gray-400 font-medium">
                  Belum ada catatan penerimaan angsuran cicilan.
                </td>
              </tr>
            ) : (
              filteredAngsuran.map((ang) => (
                <tr key={ang.id} className="hover:bg-gray-50/20 transition-colors">
                  <td className="py-3.5 px-4 font-bold font-mono text-gray-700">{ang.nomorAngsuran}</td>
                  <td className="py-3.5 px-4 font-mono text-gray-400">{ang.tanggal}</td>
                  <td className="py-3.5 px-4 font-bold text-gray-800">{ang.anggotaNama}</td>
                  <td className="py-3.5 px-4 font-extrabold font-mono text-right text-emerald-600">{formatIDR(ang.nominal)}</td>
                  <td className={`py-3.5 px-4 font-bold font-mono text-right ${ang.denda > 0 ? 'text-red-500' : 'text-gray-400'}`}>{formatIDR(ang.denda)}</td>
                  <td className="py-3.5 px-4 font-extrabold font-mono text-right text-gray-700">{formatIDR(ang.sisa)}</td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="inline-block text-[9px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {ang.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* PAYMENT FORM MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-md overflow-hidden flex flex-col">
            
            {/* Header */}
            <div className="bg-emerald-800 text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm tracking-tight">{isMember ? 'Bayar Angsuran Mandiri' : 'Input Pembayaran Angsuran'}</h3>
                <p className="text-[11px] text-emerald-200 mt-0.5">Penerimaan angsuran mengurangi saldo pinjaman luar berjalan.</p>
              </div>
              <button onClick={() => setShowModal(false)} className="text-white hover:text-emerald-200 p-1 rounded-lg hover:bg-emerald-700/50 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="p-6 space-y-4">
              
              {/* Contract Select */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Pilih Kontrak Pinjaman Aktif</label>
                <select 
                  value={formPinjamanId}
                  onChange={(e) => handleSelectPinjaman(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold text-gray-700"
                >
                  {(isMember 
                    ? pinjamanList.filter(p => p.anggotaNama.toLowerCase() === anggotaNama.toLowerCase()) 
                    : pinjamanList
                  ).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nomorPinjaman} - {p.anggotaNama} ({formatIDR(p.sisaPinjaman)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Installment Amount Info */}
              {pinjamanList.find(p => p.id === formPinjamanId) && (
                <div className="bg-gray-50 border border-gray-100 p-3 rounded-xl text-xs space-y-1">
                  <p className="font-bold uppercase font-mono text-[9px] text-gray-400">Rincian Tagihan Kontrak:</p>
                  <div className="flex justify-between">
                    <span>Angsuran Pokok + Bunga:</span>
                    <span className="font-bold font-mono text-gray-700">
                      {formatIDR(pinjamanList.find(p => p.id === formPinjamanId)!.angsuranBulanan)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sisa Pokok Utang Saat Ini:</span>
                    <span className="font-bold font-mono text-red-600">
                      {formatIDR(pinjamanList.find(p => p.id === formPinjamanId)!.sisaPinjaman)}
                    </span>
                  </div>
                </div>
              )}

              {/* Nominal Pembayaran Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Nominal Pembayaran Pokok + Bunga</label>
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

              {/* Denda Keterlambatan */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Denda Keterlambatan (Denda)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-xs text-gray-400 font-bold">IDR</span>
                  <input 
                    type="text" 
                    inputMode="numeric"
                    value={formatThousand(formDenda)}
                    onChange={(e) => setFormDenda(parseThousand(e.target.value))}
                    className="w-full text-xs pl-12 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold font-mono text-red-500"
                  />
                </div>
                <span className="text-[9px] text-gray-400 block font-medium">Bila setoran melewati batas tanggal jatuh tempo bulanan.</span>
              </div>

              {/* Simulation Result */}
              <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl flex justify-between items-center text-xs">
                <span className="font-semibold text-emerald-900">Total Kas Penerimaan:</span>
                <span className="font-extrabold text-sm text-emerald-700 font-mono">
                  {formatIDR(formNominal + formDenda)}
                </span>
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
                  Bayar Cicilan
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
