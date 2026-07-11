import React, { useState } from 'react';
import { Landmark, ArrowUpRight, ArrowDownLeft, PlusCircle, Search, Check, X } from 'lucide-react';
import { KSPDatabase, formatIDR } from '../data/mockData';
import { Kas } from '../types';

interface KasKoperasiProps {
  currentRole: 'admin' | 'bendahara' | 'anggota';
}

export const KasKoperasi: React.FC<KasKoperasiProps> = ({ currentRole }) => {
  const [kasList, setKasList] = useState<Kas[]>(KSPDatabase.getKas());
  const [searchTerm, setSearchTerm] = useState('');
  const [filterJenis, setFilterJenis] = useState<'Semua' | 'Masuk' | 'Keluar'>('Semua');

  const [showModal, setShowModal] = useState(false);
  const [formJenis, setFormJenis] = useState<'Masuk' | 'Keluar'>('Masuk');
  const [formKategori, setFormKategori] = useState('Operasional Koperasi');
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

  const isTreasurerOrAdmin = currentRole === 'admin' || currentRole === 'bendahara';

  // Metrics
  const totalMasuk = kasList.filter(k => k.jenis === 'Masuk').reduce((sum, k) => sum + k.nominal, 0);
  const totalKeluar = kasList.filter(k => k.jenis === 'Keluar').reduce((sum, k) => sum + k.nominal, 0);
  const currentSaldo = kasList[kasList.length - 1]?.saldoSetelahnya || 0;

  const handleOpenCreate = (jenis: 'Masuk' | 'Keluar') => {
    setFormJenis(jenis);
    setFormKategori(jenis === 'Masuk' ? 'Kas Masuk Lain-Lain' : 'Operasional Koperasi');
    setFormNominal(100000);
    setFormKeterangan('');
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (formNominal <= 0) {
      alert('Nominal harus lebih besar dari 0!');
      return;
    }

    // Save
    KSPDatabase.addKasEntry(formJenis, formKategori, formNominal, formKeterangan || `Transaksi manual ${formKategori}`);
    
    // Log
    KSPDatabase.logActivity('bendahara', 'bendahara', 'Manual Kas Entry', `Mencatat kas ${formJenis} senilai ${formatIDR(formNominal)} untuk ${formKeterangan}`);

    // Reload
    setKasList(KSPDatabase.getKas());
    setShowModal(false);
  };

  const filteredKas = kasList.filter(k => {
    const matchSearch = k.kategori.toLowerCase().includes(searchTerm.toLowerCase()) || k.keterangan.toLowerCase().includes(searchTerm.toLowerCase());
    const matchJenis = filterJenis === 'Semua' || k.jenis === filterJenis;
    return matchSearch && matchJenis;
  }).reverse(); // Latest first

  return (
    <div className="space-y-6">
      
      {/* Kas KPI cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Total Saldo Kas */}
        <div className="bg-gradient-to-r from-emerald-700 to-emerald-900 text-white p-5 rounded-2xl shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] text-emerald-200 font-bold uppercase tracking-wider font-mono">Saldo Kas Utama Koperasi</p>
            <h2 className="text-xl md:text-2xl font-black font-mono tracking-tight mt-1">{formatIDR(currentSaldo)}</h2>
            <span className="text-[9px] text-emerald-300 font-medium">Likuiditas Kas Siap Pakai</span>
          </div>
          <Landmark className="w-10 h-10 text-emerald-500/40 shrink-0" />
        </div>

        {/* Total Masuk */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600">
            <ArrowUpRight className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider font-mono">Akumulasi Kas Masuk</p>
            <h3 className="text-lg font-bold text-gray-800 mt-1">{formatIDR(totalMasuk)}</h3>
            <span className="text-[10px] text-emerald-500 font-semibold font-mono">Penerimaan Pokok + Wajib + Sukarela + Cicilan</span>
          </div>
        </div>

        {/* Total Keluar */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-red-50 p-3 rounded-xl text-red-600">
            <ArrowDownLeft className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider font-mono">Akumulasi Kas Keluar</p>
            <h3 className="text-lg font-bold text-gray-800 mt-1">{formatIDR(totalKeluar)}</h3>
            <span className="text-[10px] text-red-500 font-semibold font-mono">Penyaluran Kredit + Penarikan + Operasional</span>
          </div>
        </div>

      </div>

      {/* Main ledger Table Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
        
        {/* Title & Manual input buttons */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-gray-800 tracking-tight">Buku Jurnal Umum (Kas Ledger)</h2>
            <p className="text-xs text-gray-400 mt-0.5">Seluruh jurnal kas masuk dan keluar otomatis terangkum dari transaksi koperasi secara terpadu.</p>
          </div>

          {isTreasurerOrAdmin && (
            <div className="flex gap-2">
              <button 
                onClick={() => handleOpenCreate('Masuk')}
                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs px-3.5 py-2.5 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
              >
                <ArrowUpRight className="w-4 h-4" />
                Kas Masuk Manual
              </button>
              <button 
                onClick={() => handleOpenCreate('Keluar')}
                className="bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs px-3.5 py-2.5 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
              >
                <ArrowDownLeft className="w-4 h-4" />
                Kas Keluar Manual
              </button>
            </div>
          )}
        </div>

        {/* Filters and search row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative md:col-span-2">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
              <Search className="w-4 h-4" />
            </span>
            <input 
              type="text" 
              placeholder="Cari berdasarkan Kategori, Keterangan..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">Tipe Kas:</span>
            <select 
              value={filterJenis}
              onChange={(e) => setFilterJenis(e.target.value as any)}
              className="flex-1 text-xs bg-white border border-gray-200 rounded-lg p-2.5 outline-none font-medium"
            >
              <option value="Semua">Semua Aliran</option>
              <option value="Masuk">Kas Masuk Saja</option>
              <option value="Keluar">Kas Keluar Saja</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto border border-gray-100 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-[10px] uppercase font-mono tracking-wider">
                <th className="py-3 px-4 font-bold">Tanggal</th>
                <th className="py-3 px-4 font-bold">Kategori Aliran</th>
                <th className="py-3 px-4 font-bold">Keterangan Penjelasan</th>
                <th className="py-3 px-4 font-bold text-right">Debit (Kas +)</th>
                <th className="py-3 px-4 font-bold text-right">Kredit (Kas -)</th>
                <th className="py-3 px-4 font-bold text-right">Saldo Akhir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-xs font-medium">
              {filteredKas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-400">
                    Tidak ada transaksi kas yang sesuai pencarian.
                  </td>
                </tr>
              ) : (
                filteredKas.map((k) => (
                  <tr key={k.id} className="hover:bg-gray-50/20 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-gray-400">{k.tanggal}</td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                        k.jenis === 'Masuk' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                          : 'bg-red-50 text-red-700 border border-red-100'
                      }`}>
                        {k.kategori}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-gray-600 max-w-xs truncate">{k.keterangan}</td>
                    
                    {/* Debit */}
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-600">
                      {k.jenis === 'Masuk' ? `+ ${formatIDR(k.nominal)}` : '-'}
                    </td>

                    {/* Kredit */}
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-red-600">
                      {k.jenis === 'Keluar' ? `- ${formatIDR(k.nominal)}` : '-'}
                    </td>

                    {/* Balance */}
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-gray-800">{formatIDR(k.saldoSetelahnya)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* MANUAL KAS DIALOG MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-md overflow-hidden flex flex-col">
            
            {/* Header */}
            <div className="bg-emerald-800 text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm tracking-tight">Input Jurnal Kas {formJenis}</h3>
                <p className="text-[11px] text-emerald-200 mt-0.5">Penambahan/pengurangan operasional kas koperasi manual.</p>
              </div>
              <button onClick={() => setShowModal(false)} className="text-white hover:text-emerald-200 p-1 rounded-lg hover:bg-emerald-700/50 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="p-6 space-y-4">
              
              {/* Category */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Kategori Transaksi</label>
                <input 
                  type="text" 
                  required
                  value={formKategori}
                  onChange={(e) => setFormKategori(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 font-bold"
                />
              </div>

              {/* Nominal */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Nominal Transaksi (IDR)</label>
                <input 
                  type="text" 
                  inputMode="numeric"
                  required
                  value={formatThousand(formNominal)}
                  onChange={(e) => setFormNominal(parseThousand(e.target.value))}
                  className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 font-extrabold font-mono"
                />
              </div>

              {/* Keterangan */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Uraian / Keterangan Pembelian</label>
                <textarea 
                  rows={3}
                  required
                  placeholder="Keterangan pendukung..."
                  value={formKeterangan}
                  onChange={(e) => setFormKeterangan(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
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
                  Membukukan Kas
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
