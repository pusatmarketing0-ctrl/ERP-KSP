import React from 'react';
import { PiggyBank, HandCoins, AlertCircle, HelpCircle, FileText, BadgeCheck } from 'lucide-react';
import { KSPDatabase, formatIDR } from '../data/mockData';

interface DashboardAnggotaProps {
  onNavigate: (menu: string) => void;
  anggotaNama: string;
}

export const DashboardAnggota: React.FC<DashboardAnggotaProps> = ({ onNavigate, anggotaNama }) => {
  // Retrieve current member (e.g. Budi Santoso)
  const anggotaList = KSPDatabase.getAnggota();
  const activeAnggota = anggotaList.find(a => a.nama.toLowerCase() === anggotaNama.toLowerCase()) || anggotaList[0];

  const simpananList = KSPDatabase.getSimpanan().filter(s => s.anggotaId === activeAnggota.id);
  const pinjamanList = KSPDatabase.getPinjaman().filter(p => p.anggotaId === activeAnggota.id);
  const angsuranList = KSPDatabase.getAngsuran().filter(a => a.anggotaNama === activeAnggota.nama);

  // Totals for this member
  const totalSimpanan = simpananList
    .filter(s => s.status === 'Disetujui')
    .reduce((sum, s) => sum + s.nominal, 0);

  const activeLoan = pinjamanList.find(p => p.status === 'Aktif');
  const sisaPinjaman = activeLoan ? activeLoan.sisaPinjaman : 0;
  const angsuranBerikutnya = activeLoan ? activeLoan.angsuranBulanan : 0;
  const jatuhTempo = activeLoan ? activeLoan.jatuhTempo : '-';

  // Savings Breakdown
  const pokok = simpananList.filter(s => s.jenisSimpanan === 'Pokok' && s.status === 'Disetujui').reduce((sum, s) => sum + s.nominal, 0);
  const wajib = simpananList.filter(s => s.jenisSimpanan === 'Wajib' && s.status === 'Disetujui').reduce((sum, s) => sum + s.nominal, 0);
  const sukarela = simpananList.filter(s => s.jenisSimpanan === 'Sukarela' && s.status === 'Disetujui').reduce((sum, s) => sum + s.nominal, 0);

  // Combined local timeline
  const combinedHistory = [
    ...simpananList.map(s => ({ type: `Simpanan ${s.jenisSimpanan}`, date: s.tanggal, amount: s.nominal, typeFlow: 'Masuk', status: s.status })),
    ...pinjamanList.map(p => ({ type: `Pinjaman: ${p.jenisPinjamanNama}`, date: p.tanggal, amount: p.jumlah, typeFlow: 'Keluar', status: p.status })),
    ...angsuranList.map(a => ({ type: 'Angsuran Bulanan', date: a.tanggal, amount: a.nominal, typeFlow: 'Keluar', status: 'Lunas' }))
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const pendingSubmissions = [
    ...simpananList.filter(s => s.status === 'Pending'),
    ...pinjamanList.filter(p => p.status === 'Pending')
  ];

  return (
    <div className="space-y-6">
      
      {/* Personalized Welcome */}
      <div className="bg-emerald-800 text-white p-6 rounded-2xl shadow-md relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="relative z-10">
          <span className="text-emerald-300 text-xs font-mono font-bold tracking-wider uppercase">Portal Keanggotaan Mandiri</span>
          <h2 className="text-xl md:text-2xl font-bold mt-1">Selamat Datang, {activeAnggota.nama}</h2>
          <p className="text-xs text-emerald-100/90 mt-1 max-w-xl">
            Pantau tabungan, angsuran, dan ajukan layanan pinjaman digital koperasi dengan mudah. Akun Anda terhubung dengan No. Anggota <span className="font-bold font-mono text-white">{activeAnggota.nomorAnggota}</span>.
          </p>
        </div>
        <div className="relative z-10 shrink-0 flex gap-2">
          <button 
            onClick={() => onNavigate('ajukan_pinjaman')}
            className="bg-white hover:bg-emerald-50 text-emerald-800 font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-sm"
          >
            Ajukan Pinjaman
          </button>
          <button 
            onClick={() => onNavigate('ajukan_penarikan')}
            className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl border border-emerald-600 transition-all cursor-pointer shadow-sm"
          >
            Tarik Simpanan
          </button>
        </div>
        {/* Decorative ambient bubble */}
        <div className="absolute -right-16 -bottom-16 w-48 h-48 bg-emerald-700/50 rounded-full blur-2xl"></div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Total Simpanan */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600 shrink-0">
            <PiggyBank className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider font-mono">Total Simpanan Anda</p>
            <h3 className="text-xl font-bold text-gray-800 mt-1">{formatIDR(totalSimpanan)}</h3>
            <span className="text-[10px] text-gray-400 block font-mono mt-0.5">Pokok: {formatIDR(pokok)} | Wajib: {formatIDR(wajib)}</span>
          </div>
        </div>

        {/* Sisa Pinjaman */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-red-50 p-3 rounded-xl text-red-600 shrink-0">
            <HandCoins className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider font-mono">Sisa Pinjaman Berjalan</p>
            <h3 className="text-xl font-bold text-gray-800 mt-1">{formatIDR(sisaPinjaman)}</h3>
            <span className="text-[10px] text-red-500 font-semibold font-mono mt-0.5">
              {activeLoan ? `${activeLoan.jenisPinjamanNama}` : 'Tidak ada pinjaman aktif'}
            </span>
          </div>
        </div>

        {/* Angsuran Berikutnya */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-blue-50 p-3 rounded-xl text-blue-600 shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider font-mono">Angsuran Bulanan</p>
            <h3 className="text-xl font-bold text-gray-800 mt-1">{formatIDR(angsuranBerikutnya)}</h3>
            <span className="text-[10px] text-blue-500 font-semibold font-mono mt-0.5">Jatuh tempo: {jatuhTempo}</span>
          </div>
        </div>

      </div>

      {/* Breakdown and Submission Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent timeline for member */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4 border-b border-gray-50 pb-3">
            <h3 className="font-bold text-xs text-gray-800 uppercase tracking-wider font-mono">
              Riwayat Transaksi Terakhir Anda
            </h3>
            <button 
              onClick={() => onNavigate('riwayat_transaksi')}
              className="text-[11px] text-emerald-600 hover:text-emerald-800 font-bold cursor-pointer"
            >
              Lihat Semua
            </button>
          </div>

          <div className="overflow-x-auto">
            {combinedHistory.length === 0 ? (
              <div className="text-center py-12 text-gray-400 text-xs">
                Belum ada transaksi tercatat di portal Anda.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 text-[10px] uppercase font-mono">
                    <th className="py-2.5 font-semibold">Transaksi</th>
                    <th className="py-2.5 font-semibold">Tanggal</th>
                    <th className="py-2.5 font-semibold text-right">Jumlah</th>
                    <th className="py-2.5 font-semibold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs">
                  {combinedHistory.map((h, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/50">
                      <td className="py-3 font-semibold text-gray-700">{h.type}</td>
                      <td className="py-3 text-gray-400 font-mono">{h.date}</td>
                      <td className={`py-3 text-right font-bold font-mono ${h.typeFlow === 'Masuk' ? 'text-emerald-600' : 'text-blue-600'}`}>
                        {h.typeFlow === 'Masuk' ? '+' : '-'} {formatIDR(h.amount)}
                      </td>
                      <td className="py-3 text-center">
                        <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          h.status === 'Disetujui' || h.status === 'Lunas' || h.status === 'Aktif'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : h.status === 'Pending'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          {h.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Current status of submissions */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-gray-50 pb-3">
            <h3 className="font-bold text-xs text-gray-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
              <BadgeCheck className="w-4 h-4 text-emerald-600" />
              Status Pengajuan Pengurus
            </h3>
          </div>

          <div className="space-y-3">
            {pendingSubmissions.length === 0 ? (
              <div className="text-center py-12 text-gray-400 text-xs flex flex-col items-center gap-2">
                <FileText className="w-8 h-8 text-gray-300 animate-pulse" />
                Tidak ada pengajuan aktif yang tertunda (pending).
              </div>
            ) : (
              pendingSubmissions.map((sub, idx) => (
                <div key={idx} className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] bg-amber-50 text-amber-800 border border-amber-200 font-bold px-1.5 py-0.5 rounded font-mono uppercase">
                      {'jenisSimpanan' in sub ? 'Simpanan Sukarela' : 'Pengajuan Pinjaman'}
                    </span>
                    <span className="text-[9px] text-gray-400 font-mono">{sub.tanggal}</span>
                  </div>
                  <p className="text-xs font-bold text-gray-700 mt-2">
                    {'jenisSimpanan' in sub ? 'Menabung Sukarela' : 'Permohonan Modal Pinjaman'}
                  </p>
                  <p className="text-xs font-bold text-emerald-600 font-mono mt-0.5">
                    {'nominal' in sub ? formatIDR(sub.nominal) : 'jumlah' in sub ? formatIDR(sub.jumlah) : formatIDR(0)}
                  </p>
                  <div className="flex items-center gap-1.5 mt-2.5 text-[10px] text-amber-600 font-semibold bg-amber-50/50 px-2 py-1 rounded-lg">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                    Menunggu Verifikasi Bendahara
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
