import React, { useState } from 'react';
import { PiggyBank, Settings, Save, Sparkles, Check, TrendingUp } from 'lucide-react';
import { KSPDatabase, formatIDR } from '../data/mockData';

interface MasterSimpananProps {
  onActivityLog: (action: string, details: string) => void;
  triggerToast: (msg: string, type: 'success' | 'info' | 'error') => void;
}

export const MasterSimpanan: React.FC<MasterSimpananProps> = ({ onActivityLog, triggerToast }) => {
  const [pokok, setPokok] = useState(1000000);
  const [wajib, setWajib] = useState(200000);
  const [sukarelaMin, setSukarelaMin] = useState(10000);

  const formatThousand = (num: number): string => {
    if (!num) return '';
    return new Intl.NumberFormat('id-ID').format(num);
  };

  const parseThousand = (val: string): number => {
    const clean = val.replace(/\D/g, '');
    return clean ? Number(clean) : 0;
  };

  const simpananList = KSPDatabase.getSimpanan();

  // Aggregate stats
  const totalPokok = simpananList.filter(s => s.status === 'Disetujui' && s.jenisSimpanan === 'Pokok').reduce((sum, s) => sum + s.nominal, 0);
  const totalWajib = simpananList.filter(s => s.status === 'Disetujui' && s.jenisSimpanan === 'Wajib').reduce((sum, s) => sum + s.nominal, 0);
  const totalSukarela = simpananList.filter(s => s.status === 'Disetujui' && s.jenisSimpanan === 'Sukarela').reduce((sum, s) => sum + s.nominal, 0);
  const GrandTotal = totalPokok + totalWajib + totalSukarela;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (pokok < 0 || wajib < 0 || sukarelaMin < 0) {
      triggerToast('Nominal tidak boleh bernilai negatif!', 'error');
      return;
    }
    onActivityLog('Setting Simpanan', `Mengubah kebijakan pokok ke ${formatIDR(pokok)} dan wajib ke ${formatIDR(wajib)}`);
    triggerToast('Kebijakan simpanan koperasi berhasil diperbarui!', 'success');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Configuration Panel */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:col-span-1 space-y-6">
        <div>
          <h2 className="text-base font-bold text-gray-800 tracking-tight flex items-center gap-1.5">
            <Settings className="w-5 h-5 text-emerald-600" />
            Konfigurasi Nilai Simpanan
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">Atur ambang batas nominal wajib untuk seluruh anggota baru.</p>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Simpanan Pokok */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Simpanan Pokok (Awal Gabung)</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-xs text-gray-400 font-bold">IDR</span>
              <input 
                type="text" 
                inputMode="numeric"
                required
                value={formatThousand(pokok)}
                onChange={(e) => setPokok(parseThousand(e.target.value))}
                className="w-full text-xs pl-12 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold font-mono"
              />
            </div>
            <span className="text-[10px] text-gray-400 block font-medium">Hanya ditagihkan 1 kali saat pertama mendaftar.</span>
          </div>

          {/* Simpanan Wajib */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Simpanan Wajib Bulanan</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-xs text-gray-400 font-bold">IDR</span>
              <input 
                type="text" 
                inputMode="numeric"
                required
                value={formatThousand(wajib)}
                onChange={(e) => setWajib(parseThousand(e.target.value))}
                className="w-full text-xs pl-12 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold font-mono"
              />
            </div>
            <span className="text-[10px] text-gray-400 block font-medium">Wajib disetorkan anggota setiap bulan berjalan.</span>
          </div>

          {/* Minimal Sukarela */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Minimal Setor Sukarela</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-xs text-gray-400 font-bold">IDR</span>
              <input 
                type="text" 
                inputMode="numeric"
                required
                value={formatThousand(sukarelaMin)}
                onChange={(e) => setSukarelaMin(parseThousand(e.target.value))}
                className="w-full text-xs pl-12 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold font-mono"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Simpan Konfigurasi
          </button>
        </form>
      </div>

      {/* Aggregate Stats Visualizations */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:col-span-2 space-y-6">
        <div>
          <h2 className="text-base font-bold text-gray-800 tracking-tight flex items-center gap-1.5">
            <PiggyBank className="w-5 h-5 text-amber-500" />
            Ikhtisar Total Kas Simpanan Berjalan
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">Total akumulasi simpanan anggota terdaftar yang tersimpan sebagai ekuitas koperasi.</p>
        </div>

        {/* Big visual number */}
        <div className="bg-gradient-to-br from-emerald-800 to-teal-950 text-white p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between h-40">
          <div className="relative z-10 flex justify-between items-start">
            <span className="text-emerald-300 font-mono font-bold text-[10px] uppercase tracking-wider">Total Ekuitas Simpanan Anggota</span>
            <Sparkles className="w-5 h-5 text-emerald-400 shrink-0" />
          </div>
          <div className="relative z-10">
            <h1 className="text-2xl md:text-3xl font-extrabold font-mono tracking-tight">{formatIDR(GrandTotal)}</h1>
            <p className="text-[10px] text-emerald-200/90 font-mono mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              Tumbuh aman sepanjang semester aktif 2026
            </p>
          </div>
          {/* Decorative shapes */}
          <div className="absolute -right-10 -bottom-10 w-36 h-36 bg-emerald-700/40 rounded-full blur-2xl"></div>
        </div>

        {/* Split Stats Bars */}
        <div className="space-y-4">
          {/* Pokok progress */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-gray-700">Simpanan Pokok</span>
              <span className="font-bold font-mono text-emerald-600">{formatIDR(totalPokok)}</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${(totalPokok/GrandTotal)*100}%` }}></div>
            </div>
          </div>

          {/* Wajib progress */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-gray-700">Simpanan Wajib</span>
              <span className="font-bold font-mono text-blue-600">{formatIDR(totalWajib)}</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(totalWajib/GrandTotal)*100}%` }}></div>
            </div>
          </div>

          {/* Sukarela progress */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-gray-700">Simpanan Sukarela</span>
              <span className="font-bold font-mono text-amber-600">{formatIDR(totalSukarela)}</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${(totalSukarela/GrandTotal)*100}%` }}></div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
