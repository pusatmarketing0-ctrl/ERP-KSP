import React, { useState, useEffect } from 'react';

// Let's import directly from the components:
import { Sidebar as KspSidebar } from './components/Sidebar';
import { Navbar as KspNavbar } from './components/Navbar';
import { DashboardAdmin as KspDashboardAdmin } from './components/DashboardAdmin';
import { DashboardBendahara as KspDashboardBendahara } from './components/DashboardBendahara';
import { DashboardAnggota as KspDashboardAnggota } from './components/DashboardAnggota';
import { MasterAnggota as KspMasterAnggota } from './components/MasterAnggota';
import { MasterUser as KspMasterUser } from './components/MasterUser';
import { MasterSimpanan as KspMasterSimpanan } from './components/MasterSimpanan';
import { MasterPinjaman as KspMasterPinjaman } from './components/MasterPinjaman';
import { TransaksiSimpanan as KspTransaksiSimpanan } from './components/TransaksiSimpanan';
import { TransaksiPinjaman as KspTransaksiPinjaman } from './components/TransaksiPinjaman';
import { TransaksiAngsuran as KspTransaksiAngsuran } from './components/TransaksiAngsuran';
import { KasKoperasi as KspKasKoperasi } from './components/KasKoperasi';
import { ApprovalSection as KspApprovalSection } from './components/ApprovalSection';
import { LaporanKoperasi as KspLaporanKoperasi } from './components/LaporanKoperasi';
import { SettingsSection as KspSettingsSection } from './components/SettingsSection';
import { ActivityLogs as KspActivityLogs } from './components/ActivityLogs';
import { DatabaseSchema as KspDatabaseSchema } from './components/DatabaseSchema';

import { KSPDatabase, formatIDR } from './data/mockData';
import { ActivityLog, Notification, User } from './types';
import { ShieldAlert, LogIn, Lock, Sparkles, CheckCircle2, AlertTriangle, X, Mail, Phone, MapPin, Calendar, Briefcase, CreditCard, Bell, CircleUser } from 'lucide-react';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Navigation
  const [currentMenu, setCurrentMenu] = useState('Dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    setNotifications(KSPDatabase.getNotifications());
  }, [currentUser]);

  const handleMarkNotificationRead = (id: string) => {
    const updated = notifications.map(not => not.id === id ? { ...not, read: true } : not);
    setNotifications(updated);
    KSPDatabase.saveNotifications(updated);
  };

  const handleClearNotifications = () => {
    setNotifications([]);
    KSPDatabase.saveNotifications([]);
  };

  const handleResetPasswordClick = () => {
    triggerSweetAlert(
      'Ganti Password',
      'Fitur ganti kata sandi disimulasikan. Kata sandi Anda telah diperbarui ke nilai standar "password".',
      'success'
    );
  };

  // Interactive Custom alerts (Simulating SweetAlert & Toast perfectly in theme!)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'info' | 'error' } | null>(null);
  const [sweetAlert, setSweetAlert] = useState<{
    title: string;
    text: string;
    icon: 'success' | 'warning' | 'error';
    onConfirm?: () => void;
  } | null>(null);

  // Authentication logic
  const [loginUsername, setLoginUsername] = useState('admin');
  const [loginPassword, setLoginPassword] = useState('password');

  const triggerToast = (msg: string, type: 'success' | 'info' | 'error') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const triggerSweetAlert = (
    title: string,
    text: string,
    icon: 'success' | 'warning' | 'error',
    onConfirm?: () => void
  ) => {
    setSweetAlert({ title, text, icon, onConfirm });
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = KSPDatabase.getUsers();
    let searchUsername = loginUsername.toLowerCase().trim();
    if (searchUsername === 'anggota') {
      searchUsername = 'budi_anggota';
    }
    
    const found = users.find(
      u => u.username.toLowerCase() === searchUsername
    );

    if (found) {
      setCurrentUser(found);
      setIsAuthenticated(true);
      setCurrentMenu('Dashboard');
      KSPDatabase.logActivity(found.username, found.role, 'Login', 'Berhasil masuk ke dashboard ERP KSP');
      triggerToast(`Selamat datang kembali, ${found.nama}!`, 'success');
    } else {
      triggerToast('Kredensial salah! Gunakan: admin, bendahara, atau anggota.', 'error');
    }
  };

  const handleLogout = () => {
    if (currentUser) {
      KSPDatabase.logActivity(currentUser.username, currentUser.role, 'Logout', 'Keluar dari sesi sistem');
    }
    setCurrentUser(null);
    setIsAuthenticated(false);
    triggerToast('Anda telah keluar dari sesi ERP.', 'info');
  };

  const handleActivityLog = (action: string, details: string) => {
    if (currentUser) {
      KSPDatabase.logActivity(currentUser.username, currentUser.role, action, details);
    }
  };

  // Safe Switch Role from top bar (ideal for sandbox/review)
  const handleRoleChange = (role: 'admin' | 'bendahara' | 'anggota') => {
    const users = KSPDatabase.getUsers();
    const found = users.find(u => u.role === role);
    if (found) {
      setCurrentUser(found);
      setCurrentMenu('Dashboard');
      triggerToast(`Beralih simulasi hak akses ke: ${found.nama}`, 'info');
    }
  };

  // Component Content router
  const renderContent = () => {
    if (!currentUser) return null;
    const role = currentUser.role;

    // Normalization mapping from Sidebar/Dashboard IDs to App component switch cases
    const menuMapping: Record<string, string> = {
      // Common / Dashboard
      'dashboard': 'Dashboard',
      'Dashboard': 'Dashboard',

      // Master Data
      'master_anggota': 'Master Anggota',
      'Master Anggota': 'Master Anggota',
      'data_anggota': 'Master Anggota',

      'master_user': 'Master User',
      'Master User': 'Master User',

      'master_simpanan': 'Master Simpanan',
      'Master Simpanan': 'Master Simpanan',

      'master_pinjaman': 'Master Pinjaman',
      'Master Pinjaman': 'Master Pinjaman',

      // Transactions / Member actions
      'transaksi_simpanan': 'Transaksi Simpanan',
      'Transaksi Simpanan': 'Transaksi Simpanan',
      'simpanan_saya': 'Transaksi Simpanan',
      'ajukan_penarikan': 'Transaksi Simpanan',

      'transaksi_pinjaman': 'Transaksi Pinjaman',
      'Transaksi Pinjaman': 'Transaksi Pinjaman',
      'pinjaman_saya': 'Transaksi Pinjaman',
      'ajukan_pinjaman': 'Transaksi Pinjaman',

      'pembayaran_angsuran': 'Pembayaran Angsuran',
      'Pembayaran Angsuran': 'Pembayaran Angsuran',

      // Approval & Kas
      'approval': 'Approval',
      'Approval': 'Approval',
      'Approval Transaksi': 'Approval',

      'kas_koperasi': 'Kas Koperasi',
      'Kas Koperasi': 'Kas Koperasi',
      'kas_masuk': 'Kas Koperasi',
      'kas_keluar': 'Kas Koperasi',

      // Reports & Logs
      'laporan': 'Laporan',
      'Laporan': 'Laporan',
      'Laporan Finansial': 'Laporan',

      'activity_logs': 'Log Aktivitas',
      'Log Aktivitas': 'Log Aktivitas',
      'Log Aktivitas (Audit)': 'Log Aktivitas',

      'settings': 'Pengaturan',
      'Pengaturan': 'Pengaturan',
      'Pengaturan Koperasi': 'Pengaturan',

      'database_schema': 'Database Integrasi',
      'Database Integrasi': 'Database Integrasi',
      'GAS & Spreadsheet DB': 'Database Integrasi',
      
      // Anggota Specific Submenus
      'profil': 'Profil Saya',
      'riwayat_transaksi': 'Riwayat Transaksi',
      'notifikasi': 'Notifikasi Saya'
    };

    const normalizedMenu = menuMapping[currentMenu] || currentMenu;

    switch (normalizedMenu) {
      case 'Dashboard':
        if (role === 'admin') {
          return (
            <KspDashboardAdmin 
              onNavigate={setCurrentMenu} 
              onActivityLog={handleActivityLog}
            />
          );
        } else if (role === 'bendahara') {
          return (
            <KspDashboardBendahara 
              onNavigate={setCurrentMenu} 
              onActivityLog={handleActivityLog}
            />
          );
        } else {
          return (
            <KspDashboardAnggota 
              anggotaNama={currentUser.nama}
              onNavigate={setCurrentMenu}
            />
          );
        }

      case 'Master Anggota':
        return (
          <KspMasterAnggota 
            onActivityLog={handleActivityLog}
            triggerToast={triggerToast}
            triggerSweetAlert={triggerSweetAlert}
          />
        );

      case 'Master User':
        return (
          <KspMasterUser 
            currentRole={role}
            onActivityLog={handleActivityLog}
            triggerToast={triggerToast}
            triggerSweetAlert={triggerSweetAlert}
          />
        );

      case 'Master Simpanan':
        return (
          <KspMasterSimpanan 
            onActivityLog={handleActivityLog}
            triggerToast={triggerToast}
            triggerSweetAlert={triggerSweetAlert}
          />
        );

      case 'Master Pinjaman':
        return (
          <KspMasterPinjaman 
            onActivityLog={handleActivityLog}
            triggerToast={triggerToast}
            triggerSweetAlert={triggerSweetAlert}
          />
        );

      case 'Transaksi Simpanan':
        return (
          <KspTransaksiSimpanan 
            currentRole={role}
            anggotaNama={currentUser.nama}
            onActivityLog={handleActivityLog}
            triggerToast={triggerToast}
            triggerSweetAlert={triggerSweetAlert}
          />
        );

      case 'Transaksi Pinjaman':
        return (
          <KspTransaksiPinjaman 
            currentRole={role}
            anggotaNama={currentUser.nama}
            onActivityLog={handleActivityLog}
            triggerToast={triggerToast}
            triggerSweetAlert={triggerSweetAlert}
          />
        );

      case 'Pembayaran Angsuran':
        return (
          <KspTransaksiAngsuran 
            currentRole={role}
            anggotaNama={currentUser.nama}
            onActivityLog={handleActivityLog}
            triggerToast={triggerToast}
            triggerSweetAlert={triggerSweetAlert}
          />
        );

      case 'Kas Koperasi':
        return <KspKasKoperasi currentRole={role} />;

      case 'Approval':
        return (
          <KspApprovalSection 
            onActivityLog={handleActivityLog}
            triggerToast={triggerToast}
            triggerSweetAlert={triggerSweetAlert}
          />
        );

      case 'Laporan':
        return (
          <KspLaporanKoperasi 
            triggerToast={triggerToast}
            triggerSweetAlert={triggerSweetAlert}
          />
        );

      case 'Pengaturan':
        return (
          <KspSettingsSection 
            onActivityLog={handleActivityLog}
            triggerToast={triggerToast}
            triggerSweetAlert={triggerSweetAlert}
          />
        );

      case 'Log Aktivitas':
        return <KspActivityLogs />;

      case 'Database Integrasi':
        return <KspDatabaseSchema />;

      case 'Profil Saya': {
        const anggotaList = KSPDatabase.getAnggota();
        const activeAnggota = anggotaList.find(a => a.nama.toLowerCase() === currentUser.nama.toLowerCase()) || anggotaList[0];
        
        return (
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-8 max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row items-center gap-6 pb-6 border-b border-gray-100">
              <div className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center border border-emerald-100 relative shrink-0">
                <CircleUser className="w-16 h-16" />
                <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                  {activeAnggota?.status || 'Aktif'}
                </span>
              </div>
              <div className="text-center md:text-left space-y-1">
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2.5 py-1 rounded-full font-mono uppercase tracking-wider">
                  No. Anggota: {activeAnggota?.nomorAnggota || 'ANG-001'}
                </span>
                <h2 className="text-2xl font-extrabold text-gray-800 tracking-tight mt-1">{activeAnggota?.nama || currentUser.nama}</h2>
                <p className="text-xs text-gray-400 font-mono">Anggota sejak {activeAnggota?.tanggalBergabung || '12 Mei 2024'}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider font-mono border-b border-gray-50 pb-2">Informasi Pribadi</h3>
                
                <div className="flex items-center gap-3 text-xs text-gray-600">
                  <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold block font-mono">EMAIL</span>
                    <span className="font-semibold">{activeAnggota?.email || 'budi@example.com'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-gray-600">
                  <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold block font-mono">TELEPON</span>
                    <span className="font-semibold">{activeAnggota?.noHp || '081234567890'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-gray-600">
                  <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold block font-mono">TEMPAT, TANGGAL LAHIR</span>
                    <span className="font-semibold">{activeAnggota?.tempatLahir || 'Jakarta'}, {activeAnggota?.tanggalLahir || '15-08-1992'}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider font-mono border-b border-gray-50 pb-2">Pekerjaan & Alamat</h3>
                
                <div className="flex items-center gap-3 text-xs text-gray-600">
                  <Briefcase className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold block font-mono">PEKERJAAN</span>
                    <span className="font-semibold">{activeAnggota?.pekerjaan || 'Wiraswasta'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-gray-600">
                  <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold block font-mono">ALAMAT TINGGAL</span>
                    <span className="font-semibold">{activeAnggota?.alamat || 'Jl. Mangga No. 12, Jakarta'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-gray-600">
                  <CreditCard className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold block font-mono">NOMOR IDENTITAS (NIK)</span>
                    <span className="font-semibold font-mono">{activeAnggota?.nik || '3171012345678901'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100 flex justify-end">
              <button 
                onClick={() => {
                  triggerSweetAlert(
                    'Hubungi Admin',
                    'Untuk mengubah informasi profil Anda, silakan hubungi admin koperasi atau upload berkas pendukung.',
                    'warning'
                  );
                }}
                className="bg-gray-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
              >
                Ajukan Perubahan Profil
              </button>
            </div>
          </div>
        );
      }

      case 'Riwayat Transaksi': {
        const anggotaList = KSPDatabase.getAnggota();
        const activeAnggota = anggotaList.find(a => a.nama.toLowerCase() === currentUser.nama.toLowerCase()) || anggotaList[0];
        
        const simpananList = KSPDatabase.getSimpanan().filter(s => s.anggotaId === activeAnggota?.id);
        const pinjamanList = KSPDatabase.getPinjaman().filter(p => p.anggotaId === activeAnggota?.id);
        const angsuranList = KSPDatabase.getAngsuran().filter(a => a.anggotaNama === activeAnggota?.nama);

        const combinedHistory = [
          ...simpananList.map(s => ({ type: `Simpanan ${s.jenisSimpanan}`, date: s.tanggal, amount: s.nominal, typeFlow: 'Masuk', status: s.status })),
          ...pinjamanList.map(p => ({ type: `Pinjaman: ${p.jenisPinjamanNama}`, date: p.tanggal, amount: p.jumlah, typeFlow: 'Keluar', status: p.status })),
          ...angsuranList.map(a => ({ type: 'Angsuran Bulanan', date: a.tanggal, amount: a.nominal, typeFlow: 'Keluar', status: 'Lunas' }))
        ].sort((a, b) => b.date.localeCompare(a.date));

        return (
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-gray-50 pb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-800">Riwayat Lengkap Transaksi</h2>
                <p className="text-xs text-gray-400 mt-0.5">Seluruh rekaman simpanan, pinjaman, dan angsuran Anda pada koperasi.</p>
              </div>
              <span className="text-xs font-bold text-slate-500 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl font-mono">
                Total {combinedHistory.length} Transaksi
              </span>
            </div>

            <div className="overflow-x-auto">
              {combinedHistory.length === 0 ? (
                <div className="text-center py-16 text-gray-400 text-xs">
                  Belum ada transaksi tercatat di portal Anda.
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 text-[10px] uppercase font-mono">
                      <th className="py-3 font-semibold">Tipe Transaksi</th>
                      <th className="py-3 font-semibold">Tanggal Rekam</th>
                      <th className="py-3 font-semibold text-right">Nominal Arus</th>
                      <th className="py-3 font-semibold text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-xs">
                    {combinedHistory.map((h, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/50">
                        <td className="py-4 font-bold text-gray-700">{h.type}</td>
                        <td className="py-4 text-gray-400 font-mono">{h.date}</td>
                        <td className={`py-4 text-right font-bold font-mono text-sm ${h.typeFlow === 'Masuk' ? 'text-emerald-600' : 'text-blue-600'}`}>
                          {h.typeFlow === 'Masuk' ? '+' : '-'} {formatIDR(h.amount)}
                        </td>
                        <td className="py-4 text-center">
                          <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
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
        );
      }

      case 'Notifikasi Saya': {
        const myNots = notifications.filter(n => !n.userRole || n.userRole === role);
        return (
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-gray-50 pb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-800">Pusat Notifikasi Anda</h2>
                <p className="text-xs text-gray-400 mt-0.5 font-medium">Informasi terkini mengenai pengajuan, persetujuan, dan pengumuman.</p>
              </div>
              <button 
                onClick={handleClearNotifications}
                className="text-xs text-red-600 hover:text-red-800 font-bold cursor-pointer"
              >
                Hapus Semua
              </button>
            </div>

            <div className="space-y-3">
              {myNots.length === 0 ? (
                <div className="text-center py-16 text-gray-400 text-xs flex flex-col items-center gap-2">
                  <Bell className="w-10 h-10 text-gray-300 animate-pulse" />
                  Kotak masuk notifikasi Anda bersih.
                </div>
              ) : (
                myNots.map((not) => (
                  <div 
                    key={not.id} 
                    onClick={() => handleMarkNotificationRead(not.id)}
                    className={`p-4 rounded-2xl border transition-all flex gap-3 cursor-pointer ${
                      not.read 
                        ? 'bg-gray-50/50 border-gray-100 text-gray-500' 
                        : 'bg-emerald-50/30 border-emerald-100 text-gray-800 font-medium'
                    }`}
                  >
                    <div className="p-2 rounded-xl bg-white border border-gray-100 text-emerald-600 shrink-0 self-start">
                      <Bell className="w-4 h-4" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-xs">{not.message}</p>
                      <span className="text-[10px] text-gray-400 font-mono block">{not.tanggal}</span>
                    </div>
                    {!not.read && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500 mt-2 shrink-0 animate-pulse"></span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        );
      }

      default:
        return (
          <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center text-gray-500 font-medium">
            Menu "{currentMenu}" sedang dalam penyempurnaan implementasi.
          </div>
        );
    }
  };

  // Elegant Login view
  if (!isAuthenticated || !currentUser) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden font-sans selection:bg-emerald-500 selection:text-white">
        
        {/* Dynamic ambient backgrounds */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl" />

        <div className="w-full max-w-md bg-slate-950 border border-slate-800/80 rounded-3xl shadow-2xl p-8 relative space-y-6">
          
          <div className="text-center space-y-1.5">
            <div className="mx-auto w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center border border-emerald-500/30">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-extrabold text-white tracking-tight">KSP SEJAHTERA MODERN</h1>
            <p className="text-xs text-slate-400">Enterprise Resource Planning (ERP) Core System</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Username Pengguna</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <LogIn className="w-4 h-4" />
                </span>
                <input 
                  type="text" 
                  required
                  placeholder="Contoh: admin, bendahara, atau anggota"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="w-full text-xs pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl outline-none text-white focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 font-bold"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Kata Sandi (Password)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input 
                  type="password" 
                  required
                  placeholder="Sandi keamanan Anda..."
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full text-xs pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl outline-none text-white focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 font-bold"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-600/15 cursor-pointer"
            >
              Autentikasi & Masuk Portal
            </button>

          </form>

          {/* Tips card for direct sandbox navigation */}
          <div className="bg-slate-900/50 border border-slate-800/60 p-4 rounded-2xl text-[11px] text-slate-400 space-y-1.5">
            <p className="font-bold text-slate-200 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Saran Akun Pengujian:
            </p>
            <div className="grid grid-cols-3 gap-2 text-center font-mono text-[9px]">
              <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                <p className="font-bold text-emerald-400">admin</p>
                <p className="text-[8px] text-slate-500">Akses Penuh</p>
              </div>
              <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                <p className="font-bold text-blue-400">bendahara</p>
                <p className="text-[8px] text-slate-500">Kas & Jurnal</p>
              </div>
              <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                <p className="font-bold text-amber-400">anggota</p>
                <p className="text-[8px] text-slate-500">Tabungan</p>
              </div>
            </div>
            <p className="text-[9px] text-slate-500 text-center pt-1">Kata sandi bebas diisi apa saja.</p>
          </div>

        </div>

        {/* TOAST SYSTEM SIMULATION */}
        {toast && (
          <div className="fixed bottom-5 right-5 bg-slate-950 border border-slate-800 text-white p-4 rounded-xl flex items-center gap-3 shadow-2xl z-50 animate-bounce">
            <div className={`w-2.5 h-2.5 rounded-full ${
              toast.type === 'success' ? 'bg-emerald-500' : toast.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
            }`} />
            <p className="text-xs font-bold font-sans">{toast.msg}</p>
          </div>
        )}

      </div>
    );
  }

  // LOGGED IN PORTAL LAYOUT
  return (
    <div className="min-h-screen bg-gray-50/50 flex font-sans selection:bg-emerald-600 selection:text-white">
      
      {/* Dark Sidebar */}
      <KspSidebar 
        currentRole={currentUser.role}
        currentMenu={currentMenu}
        setMenu={setCurrentMenu}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        namaKoperasi={KSPDatabase.getSettings()?.namaKoperasi || 'Koperasi Simpan Pinjam'}
      />

      {/* Main ERP Layout Window */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Navbar */}
        <KspNavbar 
          currentRole={currentUser.role}
          onRoleChange={handleRoleChange}
          currentMenu={currentMenu}
          notifications={notifications}
          markNotificationRead={handleMarkNotificationRead}
          clearNotifications={handleClearNotifications}
          activeUsername={currentUser.nama}
          onResetPasswordClick={handleResetPasswordClick}
          onLogout={handleLogout}
        />

        {/* Dynamic Workspace Container */}
        <main className="flex-1 p-4 md:p-6 space-y-6 overflow-y-auto max-w-7xl w-full mx-auto">
          {renderContent()}
        </main>

      </div>

      {/* PERFECT TOAST RENDERING COMPONENT */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white p-4 rounded-xl shadow-2xl z-50 flex items-center gap-2 border border-slate-800 max-w-xs animate-slide-up">
          <div className={`w-3 h-3 rounded-full shrink-0 ${
            toast.type === 'success' ? 'bg-emerald-500' : toast.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
          }`} />
          <p className="text-[11px] font-bold">{toast.msg}</p>
        </div>
      )}

      {/* PERFECT SWEETALERT RENDERING MODAL COMPONENT */}
      {sweetAlert && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 max-w-sm w-full shadow-2xl text-center space-y-4">
            
            {/* Visual Icon Alert state */}
            <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-full">
              {sweetAlert.icon === 'success' && <CheckCircle2 className="w-12 h-12 text-emerald-600" />}
              {sweetAlert.icon === 'warning' && <AlertTriangle className="w-12 h-12 text-amber-500" />}
              {sweetAlert.icon === 'error' && <X className="w-12 h-12 text-red-600" />}
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-sm text-gray-800 tracking-tight">{sweetAlert.title}</h3>
              <p className="text-xs text-gray-400 font-medium leading-relaxed">{sweetAlert.text}</p>
            </div>

            <div className="flex justify-center gap-3 pt-2">
              {sweetAlert.onConfirm && (
                <button 
                  onClick={() => setSweetAlert(null)}
                  className="px-4 py-2 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold rounded-lg cursor-pointer transition-colors"
                >
                  Batal
                </button>
              )}
              <button 
                onClick={() => {
                  if (sweetAlert.onConfirm) sweetAlert.onConfirm();
                  setSweetAlert(null);
                }}
                className="px-5 py-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg cursor-pointer transition-colors"
              >
                Setuju / OK
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
