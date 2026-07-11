import React, { useState } from 'react';
import { Settings, Save, Database, ShieldAlert, Sparkles, Check, Download, Upload } from 'lucide-react';
import { KSPDatabase } from '../data/mockData';
import { SystemSettings } from '../types';

interface SettingsSectionProps {
  onActivityLog: (action: string, details: string) => void;
  triggerToast: (msg: string, type: 'success' | 'info' | 'error') => void;
  triggerSweetAlert: (title: string, text: string, icon: 'success' | 'warning' | 'error', onConfirm?: () => void) => void;
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  onActivityLog,
  triggerToast,
  triggerSweetAlert
}) => {
  const [settings, setSettings] = useState<SystemSettings>(KSPDatabase.getSettings());

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (settings.bungaPinjamanDefault < 0 || settings.dendaPerHariPersen < 0) {
      triggerToast('Nilai persentase bunga/denda tidak boleh negatif!', 'error');
      return;
    }

    KSPDatabase.saveSettings(settings);
    onActivityLog('Setting Koperasi', `Mengubah profil koperasi ke ${settings.namaKoperasi}`);
    triggerToast('Pengaturan koperasi berhasil diperbarui!', 'success');
  };

  // BACKUP DATABASE - REAL JSON FILE DOWNLOAD SIMULATION
  const handleBackup = () => {
    try {
      const fullDb = {
        settings: KSPDatabase.getSettings(),
        users: KSPDatabase.getUsers(),
        anggota: KSPDatabase.getAnggota(),
        simpanan: KSPDatabase.getSimpanan(),
        jenis_pinjaman: KSPDatabase.getJenisPinjaman(),
        pinjaman: KSPDatabase.getPinjaman(),
        angsuran: KSPDatabase.getAngsuran(),
        kas: KSPDatabase.getKas(),
        approvals: KSPDatabase.getApprovals(),
        logs: KSPDatabase.getLogs()
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fullDb, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `ksp_erp_backup_${new Date().toISOString().substring(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      onActivityLog('Backup Database', 'Mengekspor berkas backup JSON koperasi');
      triggerSweetAlert('Backup Berhasil!', 'File backup .json telah diunduh ke komputer Anda secara aman.', 'success');
    } catch (e) {
      triggerToast('Gagal memproses backup database', 'error');
    }
  };

  // RESTORE DATABASE - DEMO TRIGGER SIMULATION
  const handleRestore = () => {
    triggerSweetAlert(
      'Restore Database?',
      'Apakah Anda yakin ingin memulihkan database dari file? Seluruh data berjalan akan diganti dengan data backup awal.',
      'warning',
      () => {
        // Just clear and reload mock data to demonstrate state restore
        localStorage.clear();
        onActivityLog('Restore Database', 'Memulihkan data koperasi ke default pabrik');
        triggerSweetAlert('Pulih Berhasil!', 'Seluruh tabel relasional telah dimuat ulang ke status default semula.', 'success', () => {
          window.location.reload();
        });
      }
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* General Settings */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:col-span-2 space-y-6">
        <div>
          <h2 className="text-base font-bold text-gray-800 tracking-tight flex items-center gap-1.5">
            <Settings className="w-5 h-5 text-emerald-600" />
            Konfigurasi Profil Koperasi Simpan Pinjam
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">Konfigurasikan judul instansi, alamat surat-menyurat, serta kebijakan suku bunga denda default.</p>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Nama */}
            <div className="space-y-1.5 col-span-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Nama Badan Hukum Koperasi</label>
              <input 
                type="text" 
                required
                value={settings.namaKoperasi}
                onChange={(e) => setSettings({ ...settings, namaKoperasi: e.target.value })}
                className="w-full text-xs p-2.5 bg-gray-50/50 border border-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 font-bold"
              />
            </div>

            {/* Bunga default */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Suku Bunga Kredit Default (% / Bulan)</label>
              <input 
                type="number" 
                step="0.1"
                required
                value={settings.bungaPinjamanDefault}
                onChange={(e) => setSettings({ ...settings, bungaPinjamanDefault: Number(e.target.value) })}
                className="w-full text-xs p-2.5 bg-gray-50/50 border border-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 font-mono font-bold text-emerald-600"
              />
            </div>

            {/* Denda harian */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Denda Keterlambatan (% / Hari)</label>
              <input 
                type="number" 
                step="0.01"
                required
                value={settings.dendaPerHariPersen}
                onChange={(e) => setSettings({ ...settings, dendaPerHariPersen: Number(e.target.value) })}
                className="w-full text-xs p-2.5 bg-gray-50/50 border border-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 font-mono font-bold text-red-500"
              />
            </div>

            {/* Alamat */}
            <div className="space-y-1.5 col-span-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Alamat Sekretariat Utama</label>
              <textarea 
                rows={3}
                required
                value={settings.alamatKoperasi}
                onChange={(e) => setSettings({ ...settings, alamatKoperasi: e.target.value })}
                className="w-full text-xs p-2.5 bg-gray-50/50 border border-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
              />
            </div>

          </div>

          <button 
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-xs flex items-center gap-1 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Perbarui Profil Koperasi
          </button>
        </form>
      </div>

      {/* Database Maintenance and Backup */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:col-span-1 space-y-6 flex flex-col justify-between">
        <div className="space-y-5">
          <div>
            <h2 className="text-base font-bold text-gray-800 tracking-tight flex items-center gap-1.5">
              <Database className="w-5 h-5 text-indigo-500" />
              Pemeliharaan Database (DB)
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">Ekspor tabel relasional ke format cadangan atau pulihkan data lokal.</p>
          </div>

          <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl text-xs space-y-1">
            <p className="font-bold uppercase font-mono text-[9px] text-indigo-800">Status Penyimpanan:</p>
            <div className="flex justify-between text-indigo-950 font-medium">
              <span>Driver Engine:</span>
              <span className="font-bold font-mono">LocalStorage (Browser)</span>
            </div>
            <div className="flex justify-between text-indigo-950 font-medium">
              <span>Persistensi:</span>
              <span className="font-bold font-mono">Selamanya (Durable)</span>
            </div>
          </div>
        </div>

        <div className="space-y-3 mt-6">
          <button 
            onClick={handleBackup}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Backup Database (.JSON)
          </button>

          <button 
            onClick={handleRestore}
            className="w-full bg-white border border-red-200 hover:bg-red-50 text-red-600 font-bold text-xs py-3 rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Restore Database ke Default
          </button>
        </div>
      </div>

    </div>
  );
};
