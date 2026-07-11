import React from 'react';
import { Users, PiggyBank, HandCoins, Landmark, BadgeCheck, Activity, BellRing } from 'lucide-react';
import { KSPDatabase, formatIDR } from '../data/mockData';
import { LineChart, BarChart, DonutChart } from './CustomCharts';

interface DashboardAdminProps {
  onNavigate: (menu: string) => void;
}

export const DashboardAdmin: React.FC<DashboardAdminProps> = ({ onNavigate }) => {
  const anggotaList = KSPDatabase.getAnggota();
  const simpananList = KSPDatabase.getSimpanan();
  const pinjamanList = KSPDatabase.getPinjaman();
  const kasList = KSPDatabase.getKas();
  const approvals = KSPDatabase.getApprovals();

  // Metric calculations
  const totalAnggota = anggotaList.length;
  
  const totalSimpanan = simpananList
    .filter(s => s.status === 'Disetujui')
    .reduce((sum, s) => sum + s.nominal, 0);

  const totalPinjaman = pinjamanList
    .filter(p => p.status === 'Aktif')
    .reduce((sum, p) => sum + p.jumlah, 0);

  const currentKas = kasList[kasList.length - 1]?.saldoSetelahnya || 0;

  const pinjamanBerjalan = pinjamanList.filter(p => p.status === 'Aktif').length;
  const pinjamanLunas = pinjamanList.filter(p => p.status === 'Lunas').length;

  // Pie chart break down of Savings Portfolio
  const totalPokok = simpananList.filter(s => s.status === 'Disetujui' && s.jenisSimpanan === 'Pokok').reduce((sum, s) => sum + s.nominal, 0);
  const totalWajib = simpananList.filter(s => s.status === 'Disetujui' && s.jenisSimpanan === 'Wajib').reduce((sum, s) => sum + s.nominal, 0);
  const totalSukarela = simpananList.filter(s => s.status === 'Disetujui' && s.jenisSimpanan === 'Sukarela').reduce((sum, s) => sum + s.nominal, 0);

  const savingBreakdown = [
    { label: 'Simpanan Pokok', value: totalPokok, color: '#10B981' },
    { label: 'Simpanan Wajib', value: totalWajib, color: '#3B82F6' },
    { label: 'Simpanan Sukarela', value: totalSukarela, color: '#F59E0B' }
  ];

  // Graph Data construction based on mock entries
  // Let's create monthly aggregations
  const monthlyKasData = [
    { label: 'Jan', value: 250000000 },
    { label: 'Feb', value: 250000000 },
    { label: 'Mar', value: 250000000 },
    { label: 'Apr', value: 250000000 },
    { label: 'May', value: 233000000 },
    { label: 'Jun', value: 225506667 },
    { label: 'Jul', value: currentKas }
  ];

  const monthlySimpananData = [
    { label: 'Mei', value: totalPokok },
    { label: 'Jun', value: totalWajib },
    { label: 'Jul', value: totalSukarela + 500000 }
  ];

  const recentTransactions = [
    ...simpananList.map(s => ({ id: s.id, type: 'Simpanan', name: s.anggotaNama, date: s.tanggal, amount: s.nominal, flow: 'Masuk', status: s.status })),
    ...pinjamanList.map(p => ({ id: p.id, type: 'Pencairan Pinjaman', name: p.anggotaNama, date: p.tanggal, amount: p.jumlah, flow: 'Keluar', status: p.status === 'Aktif' ? 'Disetujui' : p.status }))
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const pendingApprovalsCount = approvals.filter(a => a.status === 'Pending').length;

  return (
    <div className="space-y-6">
      
      {/* Top Banner Alert if Pending Approvals */}
      {pendingApprovalsCount > 0 && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="bg-amber-100 p-2 rounded-full text-amber-700 animate-pulse">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs text-amber-800">Menunggu Verifikasi & Persetujuan</h4>
              <p className="text-xs text-amber-600 mt-0.5">Terdapat {pendingApprovalsCount} transaksi simpanan/pinjaman baru yang membutuhkan approval Anda.</p>
            </div>
          </div>
          <button 
            onClick={() => onNavigate('approval')}
            className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer shadow-xs"
          >
            Tinjau Sekarang
          </button>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* KPI: Total Anggota */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
          <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider font-mono">Anggota Terdaftar</p>
            <h3 className="text-xl font-bold text-gray-800 mt-1">{totalAnggota} Jiwa</h3>
            <span className="text-[10px] text-emerald-500 font-semibold font-mono">100% Aktif & Terverifikasi</span>
          </div>
        </div>

        {/* KPI: Kas Koperasi */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
          <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
            <Landmark className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider font-mono">Kas Utama Koperasi</p>
            <h3 className="text-xl font-bold text-gray-800 mt-1">{formatIDR(currentKas)}</h3>
            <span className="text-[10px] text-blue-500 font-semibold font-mono">Likuiditas Aman</span>
          </div>
        </div>

        {/* KPI: Total Simpanan */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
          <div className="bg-amber-50 p-3 rounded-xl text-amber-600">
            <PiggyBank className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider font-mono">Total Dana Simpanan</p>
            <h3 className="text-xl font-bold text-gray-800 mt-1">{formatIDR(totalSimpanan)}</h3>
            <span className="text-[10px] text-amber-500 font-semibold font-mono">Pokok + Wajib + Sukarela</span>
          </div>
        </div>

        {/* KPI: Total Pinjaman */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
          <div className="bg-red-50 p-3 rounded-xl text-red-600">
            <HandCoins className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider font-mono">Total Outstandings</p>
            <h3 className="text-xl font-bold text-gray-800 mt-1">{formatIDR(totalPinjaman)}</h3>
            <span className="text-[10px] text-red-500 font-semibold font-mono">{pinjamanBerjalan} Pinjaman Berjalan ({pinjamanLunas} Lunas)</span>
          </div>
        </div>

      </div>

      {/* Graphics & Charts Container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Trend Kas Koperasi (Line Chart) */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4 border-b border-gray-50 pb-3">
            <h3 className="font-bold text-xs text-gray-800 uppercase tracking-wider font-mono flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              Perkembangan Kas & Likuiditas Bulanan
            </h3>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-bold">Tahun 2026</span>
          </div>
          <LineChart data={monthlyKasData} color="#16A34A" title1="Kas Utama" />
        </div>

        {/* Savings Portfolio Breakdown (Donut Chart) */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-gray-50 pb-3">
            <h3 className="font-bold text-xs text-gray-800 uppercase tracking-wider font-mono flex items-center gap-2">
              <PiggyBank className="w-4 h-4 text-amber-500" />
              Komposisi Dana Simpanan
            </h3>
          </div>
          <DonutChart data={savingBreakdown} />
        </div>

      </div>

      {/* Bottom Grid: 10 Transaksi Terbaru & Notifikasi Approval */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 10 Transaksi Terbaru */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-50">
            <h3 className="font-bold text-xs text-gray-800 uppercase tracking-wider font-mono">Aktivitas Transaksi Terbaru</h3>
            <button 
              onClick={() => onNavigate('laporan')}
              className="text-[11px] text-emerald-600 hover:text-emerald-800 font-bold cursor-pointer"
            >
              Lihat Selengkapnya
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 text-[10px] uppercase font-mono">
                  <th className="py-2.5 font-semibold">Transaksi</th>
                  <th className="py-2.5 font-semibold">Anggota</th>
                  <th className="py-2.5 font-semibold">Tanggal</th>
                  <th className="py-2.5 font-semibold text-right">Nominal</th>
                  <th className="py-2.5 font-semibold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-xs">
                {recentTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-gray-50/50">
                    <td className="py-3 font-semibold text-gray-700">{tx.type}</td>
                    <td className="py-3 text-gray-600">{tx.name}</td>
                    <td className="py-3 text-gray-400 font-mono">{tx.date}</td>
                    <td className={`py-3 text-right font-bold font-mono ${tx.flow === 'Masuk' ? 'text-emerald-600' : 'text-blue-600'}`}>
                      {tx.flow === 'Masuk' ? '+' : '-'} {formatIDR(tx.amount)}
                    </td>
                    <td className="py-3 text-center">
                      <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        tx.status === 'Disetujui' || tx.status === 'Lunas'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : tx.status === 'Pending'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notifikasi Approval Card */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-50">
              <h3 className="font-bold text-xs text-gray-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <BadgeCheck className="w-4 h-4 text-emerald-600" />
                Antrean Approval
              </h3>
              <span className="text-[10px] bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded-full font-mono">
                {pendingApprovalsCount} Pending
              </span>
            </div>
            
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {approvals.filter(a => a.status === 'Pending').length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-xs flex flex-col items-center gap-2">
                  <BadgeCheck className="w-8 h-8 text-gray-300" />
                  Semua transaksi telah disetujui. Bersih!
                </div>
              ) : (
                approvals.filter(a => a.status === 'Pending').map((appr) => (
                  <div key={appr.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 hover:border-emerald-300 transition-colors">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-1.5 py-0.5 rounded uppercase font-mono">
                        {appr.jenisTransaksi}
                      </span>
                      <span className="text-[9px] text-gray-400 font-mono">{appr.tanggalDiajukan}</span>
                    </div>
                    <p className="text-xs font-bold text-gray-700 mt-1.5">{appr.anggotaNama}</p>
                    <p className="text-xs font-semibold text-emerald-600 font-mono mt-0.5">{formatIDR(appr.nominal)}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {pendingApprovalsCount > 0 && (
            <button
              onClick={() => onNavigate('approval')}
              className="w-full mt-4 bg-gray-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-xs cursor-pointer text-center"
            >
              Kelola Antrean Approval
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
