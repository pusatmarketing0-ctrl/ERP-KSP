import React, { useState } from 'react';
import { Bell, User, CheckCircle2, AlertCircle, X, ChevronDown, Key, RefreshCw, LogOut } from 'lucide-react';
import { UserRole, Notification } from '../types';

interface NavbarProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  currentMenu: string;
  notifications: Notification[];
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  activeUsername: string;
  onResetPasswordClick: () => void;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onRoleChange,
  currentMenu,
  notifications = [],
  markNotificationRead,
  clearNotifications,
  activeUsername,
  onResetPasswordClick,
  onLogout
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const getMenuTitle = () => {
    if (!currentMenu) return 'Dashboard';
    return currentMenu
      .split('_')
      .map(word => {
        if (!word) return '';
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(' ');
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'admin': return { label: 'Administrator', class: 'bg-red-50 text-red-700 border-red-200' };
      case 'bendahara': return { label: 'Bendahara', class: 'bg-blue-50 text-blue-700 border-blue-200' };
      case 'anggota': return { label: 'Anggota Koperasi', class: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      default: return { label: 'Pengguna', class: 'bg-gray-50 text-gray-700 border-gray-200' };
    }
  };

  const roleMeta = getRoleLabel(currentRole);

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-30 sticky top-0 shadow-xs">
      {/* Breadcrumbs / Page Title */}
      <div className="flex items-center gap-2">
        <span className="text-gray-400 text-xs font-mono font-medium">ERP</span>
        <span className="text-gray-300">/</span>
        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium uppercase font-mono tracking-wider">
          {currentRole}
        </span>
        <span className="text-gray-300">/</span>
        <h1 className="text-sm font-semibold text-gray-800 tracking-tight" id="navbar-page-title">
          {getMenuTitle()}
        </h1>
      </div>

      {/* Right side Controls */}
      <div className="flex items-center gap-4">
        
        {/* ROLE SWITCHER - Crucial for evaluating multi-role capabilities easily */}
        <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 p-1 rounded-lg">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider px-2">Role Demo:</span>
          {(['admin', 'bendahara', 'anggota'] as UserRole[]).map((role) => (
            <button
              key={role}
              onClick={() => {
                onRoleChange(role);
                setShowNotifications(false);
                setShowProfileMenu(false);
              }}
              className={`text-[11px] font-bold px-2.5 py-1 rounded-md transition-all uppercase cursor-pointer ${
                currentRole === role
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-gray-500 hover:text-gray-800 hover:bg-gray-200'
              }`}
              title={`Beralih ke Role ${role.toUpperCase()}`}
            >
              {role}
            </button>
          ))}
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="p-2 text-gray-500 hover:text-emerald-600 rounded-lg hover:bg-gray-100 transition-colors relative cursor-pointer"
            id="btn-notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 bg-red-500 text-white text-[9px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center animate-pulse border border-white">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50">
              <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
                <span className="font-semibold text-xs text-gray-800">Notifikasi Sistem</span>
                {notifications.length > 0 && (
                  <button 
                    onClick={clearNotifications}
                    className="text-[10px] text-emerald-600 hover:text-emerald-800 font-bold cursor-pointer"
                  >
                    Hapus Semua
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center text-gray-400 text-xs">
                    Tidak ada notifikasi baru
                  </div>
                ) : (
                  notifications.map((not) => (
                    <div 
                      key={not.id} 
                      className={`px-4 py-2.5 border-b border-gray-50 flex items-start gap-2.5 hover:bg-gray-50 transition-colors ${
                        !not.read ? 'bg-emerald-50/20' : ''
                      }`}
                    >
                      <span className="mt-0.5">
                        {not.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                        {not.type === 'warning' && <AlertCircle className="w-4 h-4 text-amber-500" />}
                        {not.type === 'error' && <X className="w-4 h-4 text-red-500" />}
                        {not.type === 'info' && <AlertCircle className="w-4 h-4 text-blue-400" />}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-700 leading-normal">{not.message}</p>
                        <span className="text-[9px] text-gray-400 font-mono mt-0.5 block">{not.tanggal}</span>
                      </div>
                      {!not.read && (
                        <button 
                          onClick={() => markNotificationRead(not.id)}
                          className="text-[10px] text-emerald-600 hover:text-emerald-800 font-semibold cursor-pointer shrink-0"
                          title="Tandai telah dibaca"
                        >
                          Selesai
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 text-left cursor-pointer p-1 rounded-lg hover:bg-gray-100 transition-colors"
            id="btn-user-profile"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold border border-emerald-200">
              <User className="w-4 h-4" />
            </div>
            <div className="hidden md:flex flex-col">
              <span className="text-xs font-bold text-gray-700 leading-tight truncate capitalize">{activeUsername}</span>
              <span className={`text-[9px] font-bold border px-1 rounded-md leading-none self-start mt-0.5 ${roleMeta.class}`}>
                {roleMeta.label}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-xs text-gray-400 font-semibold uppercase font-mono tracking-wider">Akun Terhubung</p>
                <p className="text-sm font-bold text-gray-800 capitalize mt-0.5">{activeUsername}</p>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">Sesi: Online</p>
              </div>
              
              <button
                onClick={() => {
                  onResetPasswordClick();
                  setShowProfileMenu(false);
                }}
                className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2 cursor-pointer font-medium"
              >
                <Key className="w-4 h-4 text-gray-400" />
                Ganti Password
              </button>

              <button
                onClick={() => {
                  if (onLogout) {
                    onLogout();
                  } else {
                    alert('Sistem logout di-simulasikan. Anda dapat mengganti role di switcher bagian atas.');
                  }
                  setShowProfileMenu(false);
                }}
                className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer font-semibold border-t border-gray-100"
              >
                <LogOut className="w-4 h-4" />
                Logout (Keluar)
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
