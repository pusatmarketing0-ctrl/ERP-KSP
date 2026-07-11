import React from 'react';
import { Landmark, Coins, PlusCircle, HandCoins, Activity, HelpCircle } from 'lucide-react';
import { KSPDatabase, formatIDR } from '../data/mockData';
import { BarChart } from './CustomCharts';

interface DashboardBendaharaProps {
  onNavigate: (menu: string) => void;
}

export const DashboardBendahara: React.FC<DashboardBendaharaProps> = ({ onNavigate }) => {
  const simpananList = KSPDatabase.getSimpanan();
  const pinjamanList = KSPDatabase.getPinjaman();
  const angsuranList = KSPDatabase.getAngsuran();
  const kasList = KSPDatabase.getKas();

  // Set "Hari Ini" as 2026-07-10 as per additional metadata
  const todayStr = '2026-07-10';

  // Calculations for Today
  const kasHariIniMasuk = kasList
    .filter(k => k.tanggal === todayStr && k.jenis === 'Masuk')
    .reduce((sum, k) => sum + k.nominal, 0);

  const kasHariIniKeluar = kasList
    .filter(k => k.tanggal === todayStr && k.jenis === 'Keluar')
    .reduce((sum, k) => sum + k.nominal, 0);

  const netKasHariIni = kasHariIniMasuk - kasHariIniKeluar;

  const simpananHariIni = simpananList
    .filter(s => s.tanggal === todayStr && s.status === 'Disetujui')
    .reduce((sum, s) => sum + s.nominal, 0);

  const angsuranHariIni = angsuranList
    .filter(a => a.tanggal === todayStr)
    .reduce((sum, a) => sum + a.nominal, 0);

  const pinjamanHariIni = pinjamanList
    .filter(p => p.tanggal === todayStr && p.status === 'Aktif')
    .reduce((sum, p) => sum + p.jumlah, 0);

  // Filter Transactions of Today
  const todayTransactions = [
    ...simpananList.filter(s => s.tanggal === todayStr).map(s => ({ id: s.id, type: `Simpanan ${s.jenisSimpanan}`, name: s.anggotaNama, amount: s.nominal, flow: 'Masuk', status: s.status, time: 'Hari ini' })),
    ...pinjamanList.filter(p => p.tanggal === todayStr).map(p => ({ id: p.id, type: 'Pencairan Pinjaman', name: p.anggotaNama, amount: p.jumlah, flow: 'Keluar', status: p.status === 'Aktif' ? 'Disetujui' : p.status, time: 'Hari ini' })),
    ...angsuranList.filter(a => a.tanggal === todayStr).map(a => ({ id: a.id, type: 'Angsuran Pinjaman', name: a.anggotaNama, amount: a.nominal, flow: 'Masuk', status: 'Lunas', time: 'Hari ini' }))
  ];

  // Cashflow entries chart
  const lastEntries = kasList.slice(-6).map(k => ({
    label: k.kategori,
    value: k.nominal
  }));

  return (
    <div className="space-y-6">
      
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Kas Hari Ini (Net) */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600">
            <Landmark className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider font-mono">Net Kas Hari Ini</p>
            <h3 className={`text-lg font-bold mt-1 ${netKasHariIni >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
              {formatIDR(netKasHariIni)}
            </h3>
            <span className="text-[10px] text-gray-400 block font-mono">Masuk: +{formatIDR(kasHariIniMasuk)}</span>
          </div>
        </div>

        {/* Simpanan Hari Ini */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-amber-50 p-3 rounded-xl text-amber-600">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider font-mono">Simpanan Masuk Hari Ini</p>
            <h3 className="text-lg font-bold text-gray-800 mt-1">{formatIDR(simpananHariIni)}</h3>
            <span className="text-[10px] text-emerald-500 font-semibold font-mono">Verifikasi Mandiri</span>
          </div>
        </div>

        {/* Angsuran Hari Ini */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
            <PlusCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider font-mono">Angsuran Masuk Hari Ini</p>
            <h3 className="text-lg font-bold text-gray-800 mt-1">{formatIDR(angsuranHariIni)}</h3>
            <span className="text-[10px] text-blue-500 font-semibold font-mono">Penerimaan Pokok + Bunga</span>
          </div>
        </div>

        {/* Pinjaman Disalurkan Hari Ini */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-red-50 p-3 rounded-xl text-red-600">
            <HandCoins className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider font-mono">Disburse Pinjaman Hari Ini</p>
            <h3 className="text-lg font-bold text-gray-800 mt-1">{formatIDR(pinjamanHariIni)}</h3>
            <span className="text-[10px] text-red-500 font-semibold font-mono">Dana Kas Keluar</span>
          </div>
        </div>

      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Today's Transactions (Table) */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4 border-b border-gray-50 pb-3">
            <h3 className="font-bold text-xs text-gray-800 uppercase tracking-wider font-mono">
              Daftar Transaksi Hari Ini ({todayStr})
            </h3>
            <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-mono">
              {todayTransactions.length} Transaksi
            </span>
          </div>

          <div className="overflow-x-auto">
            {todayTransactions.length === 0 ? (
              <div className="text-center py-12 text-gray-400 text-xs">
                Belum ada transaksi simpanan, pinjaman, atau angsuran hari ini.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 text-[10px] uppercase font-mono">
                    <th className="py-2.5 font-semibold">Tipe Transaksi</th>
                    <th className="py-2.5 font-semibold">Anggota</th>
                    <th className="py-2.5 font-semibold text-right">Nominal</th>
                    <th className="py-2.5 font-semibold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs">
                  {todayTransactions.map((tx, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/50">
                      <td className="py-3 font-semibold text-gray-700">{tx.type}</td>
                      <td className="py-3 text-gray-600">{tx.name}</td>
                      <td className={`py-3 text-right font-bold font-mono ${tx.flow === 'Masuk' ? 'text-emerald-600' : 'text-blue-600'}`}>
                        {tx.flow === 'Masuk' ? '+' : '-'} {formatIDR(tx.amount)}
                      </td>
                      <td className="py-3 text-center">
                        <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          tx.status === 'Disetujui' || tx.status === 'Lunas' || tx.status === 'Aktif'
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
            )}
          </div>
        </div>

        {/* Cashflow Graphic representation */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-gray-50 pb-3">
            <h3 className="font-bold text-xs text-gray-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-600" />
              Alur Kas Masuk & Keluar Terakhir
            </h3>
          </div>
          <BarChart data={lastEntries} color="#3B82F6" title1="Nominal Transaksi" />
        </div>

      </div>

    </div>
  );
};
