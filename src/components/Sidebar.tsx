import React from 'react';
import { 
  LayoutDashboard, Users, UserCog, Briefcase, PiggyBank, 
  HandCoins, Percent, Flame, Landmark, FileCheck2, FileBarChart2, 
  Settings, History, ChevronLeft, ChevronRight, Coins,
  PlusCircle, Database, HelpCircle, Bell, ArrowUpRight, ArrowDownLeft
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  currentRole: UserRole;
  currentMenu: string;
  setMenu: (menu: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  namaKoperasi: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRole,
  currentMenu,
  setMenu,
  collapsed,
  setCollapsed,
  namaKoperasi
}) => {
  // Define menus for each role
  const getMenuItems = () => {
    switch (currentRole) {
      case 'admin':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'master_anggota', label: 'Master Anggota', icon: Users },
          { id: 'master_user', label: 'Master User', icon: UserCog },
          { id: 'master_simpanan', label: 'Master Simpanan', icon: PiggyBank },
          { id: 'master_pinjaman', label: 'Master Pinjaman', icon: HandCoins },
          { id: 'transaksi_simpanan', label: 'Transaksi Simpanan', icon: Coins },
          { id: 'transaksi_pinjaman', label: 'Transaksi Pinjaman', icon: HandCoins },
          { id: 'pembayaran_angsuran', label: 'Pembayaran Angsuran', icon: PlusCircle },
          { id: 'approval', label: 'Approval Transaksi', icon: FileCheck2 },
          { id: 'kas_koperasi', label: 'Kas Koperasi', icon: Landmark },
          { id: 'laporan', label: 'Laporan Finansial', icon: FileBarChart2 },
          { id: 'activity_logs', label: 'Log Aktivitas (Audit)', icon: History },
          { id: 'settings', label: 'Pengaturan Koperasi', icon: Settings },
          { id: 'database_schema', label: 'GAS & Spreadsheet DB', icon: Database },
        ];
      case 'bendahara':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'data_anggota', label: 'Data Anggota', icon: Users },
          { id: 'transaksi_simpanan', label: 'Transaksi Simpanan', icon: Coins },
          { id: 'transaksi_pinjaman', label: 'Transaksi Pinjaman', icon: HandCoins },
          { id: 'pembayaran_angsuran', label: 'Pembayaran Angsuran', icon: PlusCircle },
          { id: 'kas_masuk', label: 'Kas Masuk', icon: ArrowUpRight },
          { id: 'kas_keluar', label: 'Kas Keluar', icon: ArrowDownLeft },
          { id: 'laporan', label: 'Laporan Finansial', icon: FileBarChart2 },
        ];
      case 'anggota':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'profil', label: 'Profil Saya', icon: Users },
          { id: 'simpanan_saya', label: 'Simpanan Saya', icon: PiggyBank },
          { id: 'pinjaman_saya', label: 'Pinjaman Saya', icon: HandCoins },
          { id: 'riwayat_transaksi', label: 'Riwayat Transaksi', icon: History },
          { id: 'ajukan_pinjaman', label: 'Ajukan Pinjaman', icon: PlusCircle },
          { id: 'ajukan_penarikan', label: 'Tarik Simpanan', icon: ArrowDownLeft },
          { id: 'notifikasi', label: 'Notifikasi', icon: Bell },
        ];
    }
  };

  const menuItems = getMenuItems();

  return (
    <aside 
      className={`bg-slate-900 text-slate-300 min-h-screen transition-all duration-300 flex flex-col shadow-xl border-r border-slate-800 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800 shrink-0">
        {!collapsed ? (
          <div className="flex items-center gap-2 truncate">
            <div className="bg-emerald-600 p-1.5 rounded-lg text-white">
              <Landmark className="w-5 h-5 shrink-0" />
            </div>
            <div className="flex flex-col truncate">
              <span className="font-bold text-sm text-emerald-400 tracking-wide">KSP SEJAHTERA</span>
              <span className="text-[10px] text-slate-500 font-mono tracking-tight uppercase truncate">{namaKoperasi}</span>
            </div>
          </div>
        ) : (
          <div className="bg-emerald-600 p-2 rounded-lg text-white mx-auto">
            <Landmark className="w-5 h-5" />
          </div>
        )}

        {/* Desktop collapse button */}
        {!collapsed && (
          <button 
            onClick={() => setCollapsed(true)}
            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
            id="btn-collapse-sidebar"
            title="Sembunyikan Sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Menu Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1 scrollbar-thin scrollbar-thumb-slate-800">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentMenu === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setMenu(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative cursor-pointer ${
                isActive 
                  ? 'bg-emerald-600 text-white font-semibold' 
                  : 'hover:bg-slate-800 hover:text-slate-100'
              }`}
              id={`menu-${item.id}`}
              title={collapsed ? item.label : undefined}
            >
              <IconComponent className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`} />
              
              {!collapsed && (
                <span className="truncate">{item.label}</span>
              )}

              {/* Tooltip for collapsed state */}
              {collapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-slate-950 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none shadow-md border border-slate-800">
                  {item.label}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800 text-center shrink-0">
        {collapsed ? (
          <button 
            onClick={() => setCollapsed(false)}
            className="p-1.5 hover:bg-slate-800 rounded text-slate-400 mx-auto block cursor-pointer"
            title="Tampilkan Sidebar"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        ) : (
          <div className="flex flex-col text-[10px] text-slate-500 font-mono">
            <span>KSP ERP v1.0.0</span>
            <span className="text-emerald-500/80 mt-1 font-semibold">Spreadsheet Ready</span>
          </div>
        )}
      </div>
    </aside>
  );
};
