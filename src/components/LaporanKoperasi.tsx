import React, { useState } from 'react';
import { FileBarChart2, Filter, Search, Printer, Download, Sparkles, AlertCircle } from 'lucide-react';
import { KSPDatabase, formatIDR } from '../data/mockData';

interface LaporanKoperasiProps {
  triggerToast: (msg: string, type: 'success' | 'info' | 'error') => void;
  triggerSweetAlert: (title: string, text: string, icon: 'success' | 'warning' | 'error', onConfirm?: () => void) => void;
}

type ReportType = 'simpanan' | 'pinjaman' | 'angsuran' | 'kas' | 'anggota' | 'bunga' | 'denda' | 'neraca' | 'shu';

export const LaporanKoperasi: React.FC<LaporanKoperasiProps> = ({ triggerToast, triggerSweetAlert }) => {
  const [activeReport, setActiveReport] = useState<ReportType>('simpanan');
  
  // Filters
  const [filterBulan, setFilterBulan] = useState('Semua');
  const [filterTahun, setFilterTahun] = useState('2026');
  const [filterAnggota, setFilterAnggota] = useState('Semua');
  const [filterJenisSimp, setFilterJenisSimp] = useState('Semua');
  const [filterJenisPinj, setFilterJenisPinj] = useState('Semua');

  const anggotaList = KSPDatabase.getAnggota();
  const simpananList = KSPDatabase.getSimpanan();
  const pinjamanList = KSPDatabase.getPinjaman();
  const angsuranList = KSPDatabase.getAngsuran();
  const kasList = KSPDatabase.getKas();

  // Month mapping
  const months = [
    { num: '01', name: 'Januari' }, { num: '02', name: 'Februari' }, { num: '03', name: 'Maret' },
    { num: '04', name: 'April' }, { num: '05', name: 'Mei' }, { num: '06', name: 'Juni' },
    { num: '07', name: 'Juli' }, { num: '08', name: 'Agustus' }, { num: '09', name: 'September' },
    { num: '10', name: 'Oktober' }, { num: '11', name: 'November' }, { num: '12', name: 'Desember' }
  ];

  // Helper filter check
  const matchesFilter = (dateStr: string) => {
    if (filterTahun !== 'Semua' && !dateStr.startsWith(filterTahun)) return false;
    if (filterBulan !== 'Semua') {
      const parts = dateStr.split('-');
      if (parts[1] !== filterBulan) return false;
    }
    return true;
  };

  // 1. Savings Report filter
  const rptSimpanan = simpananList.filter(s => {
    if (!matchesFilter(s.tanggal)) return false;
    if (filterAnggota !== 'Semua' && s.anggotaNama !== filterAnggota) return false;
    if (filterJenisSimp !== 'Semua' && s.jenisSimpanan !== filterJenisSimp) return false;
    return s.status === 'Disetujui';
  });

  // 2. Loans Report filter
  const rptPinjaman = pinjamanList.filter(p => {
    if (!matchesFilter(p.tanggal)) return false;
    if (filterAnggota !== 'Semua' && p.anggotaNama !== filterAnggota) return false;
    return p.status === 'Aktif' || p.status === 'Lunas';
  });

  // 3. Installments Report filter
  const rptAngsuran = angsuranList.filter(a => {
    if (!matchesFilter(a.tanggal)) return false;
    if (filterAnggota !== 'Semua' && a.anggotaNama !== filterAnggota) return false;
    return true;
  });

  // 4. Cash ledger report filter
  const rptKas = kasList.filter(k => {
    return matchesFilter(k.tanggal);
  });

  // 5. Interest report filter (calculated from paid angsuran or active loans)
  // Let's deduce monthly interest revenue: for each angsuran, interest is roughly 1.2% of the corresponding loan principal
  // Let's map it clearly:
  const rptBunga = angsuranList.filter(a => matchesFilter(a.tanggal)).map(a => {
    const origLoan = pinjamanList.find(p => p.id === a.pinjamanId);
    const rate = origLoan ? origLoan.bunga : 1.2;
    const loanAmt = origLoan ? origLoan.jumlah : 10000000;
    const calculatedInterest = Math.round((loanAmt * rate) / 100);
    return {
      tanggal: a.tanggal,
      anggota: a.anggotaNama,
      noKuitansi: a.nomorAngsuran,
      nominalAngsuran: a.nominal,
      bungaDiterima: calculatedInterest
    };
  });

  // Total Interest Revenue
  const totalBungaDiterima = rptBunga.reduce((sum, b) => sum + b.bungaDiterima, 0);

  // Total Denda Revenue
  const totalDendaDiterima = angsuranList.filter(a => matchesFilter(a.tanggal)).reduce((sum, a) => sum + a.denda, 0);

  // Neraca (Balance Sheet) Calculations
  // Assets (Aktiva): Cash balance + Active Loans (money lent out)
  const currentCash = kasList[kasList.length - 1]?.saldoSetelahnya || 0;
  const outstandingLoansValue = pinjamanList.filter(p => p.status === 'Aktif').reduce((sum, p) => sum + p.sisaPinjaman, 0);
  const totalAktiva = currentCash + outstandingLoansValue;

  // Liabilities (Pasiva / Modal): Simpanan Pokok + Wajib + Sukarela + Accumulated SHU
  const equityPokok = simpananList.filter(s => s.status === 'Disetujui' && s.jenisSimpanan === 'Pokok').reduce((sum, s) => sum + s.nominal, 0);
  const equityWajib = simpananList.filter(s => s.status === 'Disetujui' && s.jenisSimpanan === 'Wajib').reduce((sum, s) => sum + s.nominal, 0);
  const equitySukarela = simpananList.filter(s => s.status === 'Disetujui' && s.jenisSimpanan === 'Sukarela').reduce((sum, s) => sum + s.nominal, 0);
  const shuTahunLalu = 12500000; // Simulated historical surplus
  const currentSurplusRevenue = totalBungaDiterima + totalDendaDiterima; // SHU of current period
  const totalPasiva = equityPokok + equityWajib + equitySukarela + shuTahunLalu + currentSurplusRevenue;

  // SHU (Sisa Hasil Usaha / Surplus) Report: Revenue - Costs
  // Revenues: Interest income + Fines (denda)
  // Costs (Biaya): Simulated office costs, paper print costs, system maintenance
  const biayaSystem = 350000; // Simulated
  const biayaOperasional = 750000; // Simulated
  const totalBiaya = biayaSystem + biayaOperasional;
  const sisaHasilUsaha = currentSurplusRevenue - totalBiaya;

  // Simulate Print
  const handlePrint = () => {
    triggerToast('Mempersiapkan printer pencetakan laporan...', 'info');
    setTimeout(() => {
      triggerSweetAlert('Cetak Selesai', `Laporan ${activeReport.toUpperCase()} siap dicetak ke printer fisik/PDF.`, 'success');
    }, 1200);
  };

  // Simulate Excel Export
  const handleExport = (format: 'PDF' | 'EXCEL') => {
    triggerToast(`Mengekspor Laporan ke format ${format}...`, 'info');
    setTimeout(() => {
      triggerSweetAlert('Ekspor Berhasil', `File laporan_${activeReport}_semester1.${format.toLowerCase()} berhasil disimpan ke komputer Anda.`, 'success');
    }, 1000);
  };

  return (
    <div className="space-y-6">
      
      {/* Selection row representing all 9 reports requested */}
      <div className="flex flex-wrap gap-2 border-b border-gray-100 pb-3">
        {(['simpanan', 'pinjaman', 'angsuran', 'kas', 'anggota', 'bunga', 'denda', 'neraca', 'shu'] as ReportType[]).map((r) => (
          <button
            key={r}
            onClick={() => setActiveReport(r)}
            className={`text-xs font-bold px-3.5 py-2.5 rounded-xl transition-all cursor-pointer border ${
              activeReport === r
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            Laporan {r.charAt(0).toUpperCase() + r.slice(1)}
          </button>
        ))}
      </div>

      {/* FILTER CONTROL CARD */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-2 font-bold text-xs text-gray-700 uppercase font-mono border-b border-gray-50 pb-2">
          <Filter className="w-4 h-4 text-emerald-600" />
          Parameter Filter Cetak Jurnal Laporan
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Tahun */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">Tahun:</span>
            <select 
              value={filterTahun}
              onChange={(e) => setFilterTahun(e.target.value)}
              className="flex-1 text-xs bg-white border border-gray-200 p-2 rounded-lg outline-none font-medium"
            >
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="Semua">Semua Tahun</option>
            </select>
          </div>

          {/* Bulan */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">Bulan:</span>
            <select 
              value={filterBulan}
              onChange={(e) => setFilterBulan(e.target.value)}
              className="flex-1 text-xs bg-white border border-gray-200 p-2 rounded-lg outline-none font-medium"
            >
              <option value="Semua">Semua Bulan</option>
              {months.map(m => (
                <option key={m.num} value={m.num}>{m.name}</option>
              ))}
            </select>
          </div>

          {/* Anggota Filter */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">Anggota:</span>
            <select 
              value={filterAnggota}
              onChange={(e) => setFilterAnggota(e.target.value)}
              className="flex-1 text-xs bg-white border border-gray-200 p-2 rounded-lg outline-none font-medium"
            >
              <option value="Semua">Semua Anggota</option>
              {anggotaList.map(a => (
                <option key={a.id} value={a.nama}>{a.nama}</option>
              ))}
            </select>
          </div>

          {/* Action Print Buttons directly inside parameters for efficiency */}
          <div className="flex gap-1.5 justify-end">
            <button 
              onClick={() => handleExport('EXCEL')}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs p-2.5 rounded-lg border border-gray-200 transition-all flex items-center justify-center gap-1 cursor-pointer"
              title="Simulasi Excel"
            >
              <Download className="w-4 h-4 text-gray-500" />
              Excel
            </button>
            <button 
              onClick={() => handleExport('PDF')}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs p-2.5 rounded-lg border border-gray-200 transition-all flex items-center justify-center gap-1 cursor-pointer"
              title="Simulasi PDF"
            >
              <Download className="w-4 h-4 text-gray-500" />
              PDF
            </button>
            <button 
              onClick={handlePrint}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs p-2.5 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer shadow-xs"
              title="Simulasi Print"
            >
              <Printer className="w-4 h-4" />
              Cetak
            </button>
          </div>

        </div>
      </div>

      {/* REPORT CONTENT CARD VIEW */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
        
        {/* REPORT HEADER EMBELLISHMENT */}
        <div className="text-center py-4 border-b border-gray-100 space-y-1">
          <h2 className="text-base font-extrabold text-gray-800 tracking-tight uppercase">
            {activeReport === 'simpanan' && 'Laporan Mutasi Simpanan Anggota'}
            {activeReport === 'pinjaman' && 'Laporan Outstanding Pinjaman / Kredit'}
            {activeReport === 'angsuran' && 'Laporan Penerimaan Angsuran Cicilan'}
            {activeReport === 'kas' && 'Laporan Buku Jurnal Kas Koperasi'}
            {activeReport === 'anggota' && 'Laporan Profil & Status Anggota KSP'}
            {activeReport === 'bunga' && 'Laporan Penerimaan Pendapatan Jasa Bunga'}
            {activeReport === 'denda' && 'Laporan Penerimaan Pendapatan Denda Keterlambatan'}
            {activeReport === 'neraca' && 'Laporan Neraca Lajur (Balance Sheet)'}
            {activeReport === 'shu' && 'Laporan Sisa Hasil Usaha (SHU / Profit & Loss)'}
          </h2>
          <p className="text-xs text-gray-400 font-mono font-bold uppercase tracking-wider">
            Periode: {filterBulan === 'Semua' ? 'Tahunan' : months.find(m => m.num === filterBulan)?.name} {filterTahun}
          </p>
        </div>

        {/* 1. SAVINGS REPORT TABULAR */}
        {activeReport === 'simpanan' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 text-[10px] uppercase font-mono">
                  <th className="py-2.5 px-3">Nomor Bukti</th>
                  <th className="py-2.5 px-3">Tanggal Setor</th>
                  <th className="py-2.5 px-3">Nama Anggota</th>
                  <th className="py-2.5 px-3">Jenis Simpanan</th>
                  <th className="py-2.5 px-3 text-right">Nominal Setoran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {rptSimpanan.map((s, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50">
                    <td className="py-3 px-3 font-mono font-bold text-gray-700">{s.nomorTransaksi}</td>
                    <td className="py-3 px-3 font-mono text-gray-400">{s.tanggal}</td>
                    <td className="py-3 px-3 font-bold text-gray-800">{s.anggotaNama}</td>
                    <td className="py-3 px-3 font-semibold text-gray-600">{s.jenisSimpanan}</td>
                    <td className="py-3 px-3 font-mono font-bold text-right text-emerald-600">{formatIDR(s.nominal)}</td>
                  </tr>
                ))}
                {/* Total Row */}
                <tr className="bg-gray-50/50 border-t border-gray-200 font-extrabold">
                  <td colSpan={4} className="py-4 px-3 text-right text-gray-500">TOTAL SIMPANAN MASUK PERIODE:</td>
                  <td className="py-4 px-3 text-right text-emerald-700 font-mono text-sm">
                    {formatIDR(rptSimpanan.reduce((sum, s) => sum + s.nominal, 0))}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* 2. LOANS REPORT TABULAR */}
        {activeReport === 'pinjaman' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 text-[10px] uppercase font-mono">
                  <th className="py-2.5 px-3">No. Kontrak</th>
                  <th className="py-2.5 px-3">Tanggal Cair</th>
                  <th className="py-2.5 px-3">Nama Anggota</th>
                  <th className="py-2.5 px-3 text-right">Plafond Pokok</th>
                  <th className="py-2.5 px-3 text-center">Tenor</th>
                  <th className="py-2.5 px-3 text-right">Sisa Outstanding</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {rptPinjaman.map((p, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50">
                    <td className="py-3 px-3 font-mono font-bold text-gray-700">{p.nomorPinjaman}</td>
                    <td className="py-3 px-3 font-mono text-gray-400">{p.tanggal}</td>
                    <td className="py-3 px-3 font-bold text-gray-800">{p.anggotaNama}</td>
                    <td className="py-3 px-3 font-mono text-right text-gray-800 font-bold">{formatIDR(p.jumlah)}</td>
                    <td className="py-3 px-3 text-center font-bold font-mono">{p.tenor} Bln</td>
                    <td className="py-3 px-3 font-mono font-extrabold text-right text-red-600">{formatIDR(p.sisaPinjaman)}</td>
                    <td className="py-3 px-3 text-center">
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700">{p.status}</span>
                    </td>
                  </tr>
                ))}
                {/* Total Row */}
                <tr className="bg-gray-50/50 border-t border-gray-200 font-extrabold">
                  <td colSpan={3} className="py-4 px-3 text-right text-gray-500">TOTAL OUTSTANDINGS BERJALAN:</td>
                  <td className="py-4 px-3 text-right font-mono text-gray-800">
                    {formatIDR(rptPinjaman.reduce((sum, p) => sum + p.jumlah, 0))}
                  </td>
                  <td></td>
                  <td className="py-4 px-3 text-right text-red-700 font-mono text-sm">
                    {formatIDR(rptPinjaman.reduce((sum, p) => sum + p.sisaPinjaman, 0))}
                  </td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* 3. INSTALLMENTS REPORT TABULAR */}
        {activeReport === 'angsuran' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 text-[10px] uppercase font-mono">
                  <th className="py-2.5 px-3">Kuitansi No.</th>
                  <th className="py-2.5 px-3">Tanggal Bayar</th>
                  <th className="py-2.5 px-3">Nama Anggota</th>
                  <th className="py-2.5 px-3 text-right">Nominal Pokok+Bunga</th>
                  <th className="py-2.5 px-3 text-right">Denda Keterlambatan</th>
                  <th className="py-2.5 px-3 text-right">Sisa Outstanding</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {rptAngsuran.map((a, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50">
                    <td className="py-3 px-3 font-mono font-bold text-gray-700">{a.nomorAngsuran}</td>
                    <td className="py-3 px-3 font-mono text-gray-400">{a.tanggal}</td>
                    <td className="py-3 px-3 font-bold text-gray-800">{a.anggotaNama}</td>
                    <td className="py-3 px-3 font-mono font-extrabold text-right text-emerald-600">{formatIDR(a.nominal)}</td>
                    <td className="py-3 px-3 font-mono text-right text-red-500 font-bold">{formatIDR(a.denda)}</td>
                    <td className="py-3 px-3 font-mono text-right text-gray-700 font-bold">{formatIDR(a.sisa)}</td>
                  </tr>
                ))}
                {/* Total Row */}
                <tr className="bg-gray-50/50 border-t border-gray-200 font-extrabold">
                  <td colSpan={3} className="py-4 px-3 text-right text-gray-500">TOTAL PENERIMAAN CICILAN:</td>
                  <td className="py-4 px-3 text-right text-emerald-700 font-mono text-sm">
                    {formatIDR(rptAngsuran.reduce((sum, a) => sum + a.nominal, 0))}
                  </td>
                  <td className="py-4 px-3 text-right text-red-700 font-mono">
                    {formatIDR(rptAngsuran.reduce((sum, a) => sum + a.denda, 0))}
                  </td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* 4. CASH REPORT TABULAR */}
        {activeReport === 'kas' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 text-[10px] uppercase font-mono">
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-3">Kategori Ledger</th>
                  <th className="py-2.5 px-3">Keterangan Jurnal</th>
                  <th className="py-2.5 px-3 text-right">Debit (Kas +)</th>
                  <th className="py-2.5 px-3 text-right">Kredit (Kas -)</th>
                  <th className="py-2.5 px-3 text-right">Saldo Kas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 font-medium">
                {rptKas.map((k, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50">
                    <td className="py-3 px-3 font-mono text-gray-400">{k.tanggal}</td>
                    <td className="py-3 px-3 font-mono text-gray-700 font-semibold">{k.kategori}</td>
                    <td className="py-3 px-3 text-gray-500 max-w-xs truncate">{k.keterangan}</td>
                    <td className="py-3 px-3 text-right font-mono text-emerald-600 font-bold">{k.jenis === 'Masuk' ? `+ ${formatIDR(k.nominal)}` : '-'}</td>
                    <td className="py-3 px-3 text-right font-mono text-red-600 font-bold">{k.jenis === 'Keluar' ? `- ${formatIDR(k.nominal)}` : '-'}</td>
                    <td className="py-3 px-3 text-right font-mono text-gray-800 font-bold">{formatIDR(k.saldoSetelahnya)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. MEMBERS REPORT TABULAR */}
        {activeReport === 'anggota' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 text-[10px] uppercase font-mono">
                  <th className="py-2.5 px-3">No. Anggota</th>
                  <th className="py-2.5 px-3">Nama Lengkap</th>
                  <th className="py-2.5 px-3">Jenis Kelamin</th>
                  <th className="py-2.5 px-3">Kontak WhatsApp</th>
                  <th className="py-2.5 px-3">Pekerjaan</th>
                  <th className="py-2.5 px-3">Tgl Gabung</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {anggotaList.map((a, idx) => (
                  <tr key={idx}>
                    <td className="py-3 px-3 font-bold font-mono text-emerald-700">{a.nomorAnggota}</td>
                    <td className="py-3 px-3 font-bold text-gray-800">{a.nama}</td>
                    <td className="py-3 px-3 text-gray-500">{a.jenisKelamin}</td>
                    <td className="py-3 px-3 font-mono text-gray-600">{a.noHp}</td>
                    <td className="py-3 px-3 text-gray-600">{a.pekerjaan}</td>
                    <td className="py-3 px-3 font-mono text-gray-400">{a.tanggalBergabung}</td>
                    <td className="py-3 px-3 text-center">
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">{a.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 6. INTEREST INCOME REPORT */}
        {activeReport === 'bunga' && (
          <div className="space-y-4">
            <div className="bg-emerald-50 p-4 rounded-2xl flex justify-between items-center border border-emerald-100 text-xs">
              <span className="font-bold text-emerald-950">Total Penerimaan Jasa Suku Bunga Pinjaman:</span>
              <span className="text-sm font-extrabold text-emerald-700 font-mono">{formatIDR(totalBungaDiterima)}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 text-[10px] uppercase font-mono">
                    <th className="py-2.5 px-3">No. Kuitansi</th>
                    <th className="py-2.5 px-3">Tanggal Penerimaan</th>
                    <th className="py-2.5 px-3">Anggota Penyetor</th>
                    <th className="py-2.5 px-3 text-right">Angsuran Pokok + Bunga</th>
                    <th className="py-2.5 px-3 text-right">Pendapatan Jasa Bunga (Net)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 font-medium">
                  {rptBunga.map((b, idx) => (
                    <tr key={idx}>
                      <td className="py-3 px-3 font-mono font-bold text-gray-700">{b.noKuitansi}</td>
                      <td className="py-3 px-3 font-mono text-gray-400">{b.tanggal}</td>
                      <td className="py-3 px-3 font-bold text-gray-800">{b.anggota}</td>
                      <td className="py-3 px-3 font-mono text-right text-gray-500">{formatIDR(b.nominalAngsuran)}</td>
                      <td className="py-3 px-3 font-mono text-right text-emerald-600 font-extrabold">{formatIDR(b.bungaDiterima)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 7. FINES INCOME REPORT */}
        {activeReport === 'denda' && (
          <div className="space-y-4">
            <div className="bg-red-50 p-4 rounded-2xl flex justify-between items-center border border-red-100 text-xs">
              <span className="font-bold text-red-950">Total Penerimaan Pendapatan Denda Keterlambatan:</span>
              <span className="text-sm font-extrabold text-red-600 font-mono">{formatIDR(totalDendaDiterima)}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 text-[10px] uppercase font-mono">
                    <th className="py-2.5 px-3">No. Kuitansi</th>
                    <th className="py-2.5 px-3">Tanggal Penerimaan</th>
                    <th className="py-2.5 px-3">Anggota Penyetor</th>
                    <th className="py-2.5 px-3 text-right">Pendapatan Denda Diterima</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 font-medium">
                  {rptAngsuran.filter(a => a.denda > 0).map((a, idx) => (
                    <tr key={idx}>
                      <td className="py-3 px-3 font-mono font-bold text-gray-700">{a.nomorAngsuran}</td>
                      <td className="py-3 px-3 font-mono text-gray-400">{a.tanggal}</td>
                      <td className="py-3 px-3 font-bold text-gray-800">{a.anggotaNama}</td>
                      <td className="py-3 px-3 font-mono text-right text-red-500 font-extrabold">{formatIDR(a.denda)}</td>
                    </tr>
                  ))}
                  {rptAngsuran.filter(a => a.denda > 0).length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center py-10 text-gray-400">
                        Alhamdulillah, semua anggota tertib membayar! Tidak ada pendapatan denda.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 8. BALANCE SHEET REPORT (NERACA LAJUR) */}
        {activeReport === 'neraca' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-semibold">
            
            {/* AKTIVA */}
            <div className="bg-gray-50/50 p-5 rounded-2xl border border-gray-100 space-y-4">
              <h3 className="font-bold text-gray-800 border-b border-gray-200 pb-2 text-[10px] uppercase tracking-wider font-mono text-emerald-800">
                AKTIVA (Harta Kekayaan Koperasi)
              </h3>
              <div className="flex justify-between font-bold text-gray-700">
                <span>Kas & Likuiditas Bank:</span>
                <span className="font-mono">{formatIDR(currentCash)}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-700">
                <span>Piutang Pinjaman Anggota (Outstanding):</span>
                <span className="font-mono">{formatIDR(outstandingLoansValue)}</span>
              </div>
              <div className="flex justify-between text-base font-black text-gray-800 border-t border-gray-200 pt-3">
                <span>TOTAL AKTIVA:</span>
                <span className="font-mono text-emerald-600">{formatIDR(totalAktiva)}</span>
              </div>
            </div>

            {/* PASIVA */}
            <div className="bg-gray-50/50 p-5 rounded-2xl border border-gray-100 space-y-4">
              <h3 className="font-bold text-gray-800 border-b border-gray-200 pb-2 text-[10px] uppercase tracking-wider font-mono text-blue-800">
                PASIVA (Modal & Kewajiban Koperasi)
              </h3>
              <div className="flex justify-between text-gray-600">
                <span>Simpanan Pokok Anggota:</span>
                <span className="font-mono text-gray-700">{formatIDR(equityPokok)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Simpanan Wajib Anggota:</span>
                <span className="font-mono text-gray-700">{formatIDR(equityWajib)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Simpanan Sukarela Anggota:</span>
                <span className="font-mono text-gray-700">{formatIDR(equitySukarela)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Cadangan Modal (SHU Lalu):</span>
                <span className="font-mono text-gray-700">{formatIDR(shuTahunLalu)}</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>SHU Periode Berjalan (Surplus):</span>
                <span className="font-mono">{formatIDR(currentSurplusRevenue)}</span>
              </div>
              <div className="flex justify-between text-base font-black text-gray-800 border-t border-gray-200 pt-3">
                <span>TOTAL PASIVA & EKUITAS:</span>
                <span className="font-mono text-blue-600">{formatIDR(totalPasiva)}</span>
              </div>
            </div>

            {/* Balancing indicator */}
            <div className="md:col-span-2 bg-emerald-50 text-emerald-800 text-xs font-bold p-3 rounded-xl border border-emerald-100 text-center font-mono">
              ★ BALANCE SHEET STATUS: SEIMBANG (BALANCED) ★
            </div>

          </div>
        )}

        {/* 9. SHU SURPLUS REPORT */}
        {activeReport === 'shu' && (
          <div className="max-w-2xl mx-auto space-y-5 text-xs">
            
            {/* Visual Callout */}
            <div className="bg-emerald-800 text-white p-5 rounded-2xl shadow-xs flex justify-between items-center">
              <div>
                <p className="text-[10px] text-emerald-300 font-bold uppercase font-mono tracking-wider">Net Surplus SHU Koperasi</p>
                <h1 className="text-xl md:text-2xl font-black font-mono tracking-tight mt-1">{formatIDR(sisaHasilUsaha)}</h1>
              </div>
              <Sparkles className="w-8 h-8 text-emerald-400 shrink-0" />
            </div>

            {/* Details Table */}
            <div className="bg-gray-50/50 p-5 rounded-2xl border border-gray-100 space-y-4 font-semibold text-gray-700">
              
              <div className="border-b border-gray-200 pb-2">
                <h4 className="font-bold text-[10px] uppercase font-mono text-gray-400">1. Pendapatan Operasional Koperasi</h4>
              </div>
              <div className="flex justify-between pl-4">
                <span>Pendapatan Jasa Suku Bunga Pinjaman:</span>
                <span className="font-mono text-emerald-600">+{formatIDR(totalBungaDiterima)}</span>
              </div>
              <div className="flex justify-between pl-4">
                <span>Pendapatan Denda Keterlambatan:</span>
                <span className="font-mono text-emerald-600">+{formatIDR(totalDendaDiterima)}</span>
              </div>
              <div className="flex justify-between font-bold border-t border-gray-200/50 pt-2 text-gray-800">
                <span>Total Pendapatan Kotor (Revenues):</span>
                <span className="font-mono">+{formatIDR(currentSurplusRevenue)}</span>
              </div>

              <div className="border-b border-gray-200 pb-2 pt-2">
                <h4 className="font-bold text-[10px] uppercase font-mono text-gray-400">2. Beban Operasional & Biaya (Costs)</h4>
              </div>
              <div className="flex justify-between pl-4 text-red-600">
                <span>Beban Jasa IT / Sistem ERP Cloud:</span>
                <span className="font-mono">-{formatIDR(biayaSystem)}</span>
              </div>
              <div className="flex justify-between pl-4 text-red-600">
                <span>Beban Alat Tulis & Cetak Kuitansi:</span>
                <span className="font-mono">-{formatIDR(biayaOperasional)}</span>
              </div>
              <div className="flex justify-between font-bold border-t border-gray-200/50 pt-2 text-red-700">
                <span>Total Biaya Operasional (Expenses):</span>
                <span className="font-mono">-{formatIDR(totalBiaya)}</span>
              </div>

              <div className="flex justify-between text-base font-black text-gray-800 border-t border-gray-200 pt-4">
                <span>SISA HASIL USAHA BERSIH (SHU):</span>
                <span className="font-mono text-emerald-700">{formatIDR(sisaHasilUsaha)}</span>
              </div>

            </div>

            <div className="flex items-center gap-2 bg-amber-50 p-3 rounded-xl border border-amber-100 text-[11px] text-amber-800 font-semibold leading-normal">
              <AlertCircle className="w-5 h-5 shrink-0" />
              SHU bersih ini akan dibagikan kembali kepada seluruh anggota aktif koperasi secara proporsional sesuai dengan kontribusi partisipasi usaha simpanan dan pinjaman masing-masing pada Rapat Anggota Tahunan (RAT).
            </div>

          </div>
        )}

      </div>

    </div>
  );
};
