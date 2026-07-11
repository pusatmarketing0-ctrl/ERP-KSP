import React, { useState } from 'react';
import { Search, UserPlus, ShieldAlert, Key, Trash2, Edit2, Check, X, ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { KSPDatabase } from '../data/mockData';
import { User, UserRole } from '../types';

interface MasterUserProps {
  currentRole: UserRole;
  onActivityLog: (action: string, details: string) => void;
  triggerToast: (msg: string, type: 'success' | 'info' | 'error') => void;
  triggerSweetAlert: (title: string, text: string, icon: 'success' | 'warning' | 'error', onConfirm?: () => void) => void;
}

export const MasterUser: React.FC<MasterUserProps> = ({ 
  currentRole, 
  onActivityLog, 
  triggerToast, 
  triggerSweetAlert 
}) => {
  const [userList, setUserList] = useState<User[]>(KSPDatabase.getUsers());
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formUsername, setFormUsername] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('anggota');
  const [formStatus, setFormStatus] = useState<'aktif' | 'nonaktif'>('aktif');
  
  const [showPassword, setShowPassword] = useState(false);

  const isAdmin = currentRole === 'admin';

  // Handle Create User
  const handleOpenCreate = () => {
    if (!isAdmin) {
      triggerToast('Hanya Administrator yang dapat mengelola akun master user!', 'error');
      return;
    }
    setEditingId(null);
    setFormUsername('');
    setFormPassword('');
    setFormRole('anggota');
    setFormStatus('aktif');
    setShowModal(true);
  };

  // Handle Edit User / Reset Password
  const handleOpenEdit = (user: User) => {
    if (!isAdmin) {
      triggerToast('Hanya Administrator yang dapat mengelola akun master user!', 'error');
      return;
    }
    setEditingId(user.id);
    setFormUsername(user.username);
    setFormPassword(''); // Empty, password only changed if typed
    setFormRole(user.role);
    setFormStatus(user.status);
    setShowModal(true);
  };

  // Save Account
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formUsername.trim()) {
      triggerToast('Username tidak boleh kosong!', 'error');
      return;
    }

    if (editingId) {
      const updated = userList.map(u => {
        if (u.id === editingId) {
          return {
            ...u,
            username: formUsername,
            role: formRole,
            status: formStatus
          };
        }
        return u;
      });
      KSPDatabase.saveUsers(updated);
      setUserList(updated);
      setShowModal(false);
      onActivityLog('Edit User', `Mengubah akun user ${formUsername} (Role: ${formRole})`);
      triggerToast(`Akun ${formUsername} berhasil diperbarui!`, 'success');
    } else {
      if (!formPassword) {
        triggerToast('Password wajib diisi untuk akun baru!', 'error');
        return;
      }
      const newUser: User = {
        id: `usr-${Date.now()}`,
        username: formUsername.toLowerCase().replace(/\s+/g, ''),
        nama: formUsername,
        role: formRole,
        status: formStatus,
        lastLogin: '-'
      };
      
      const updated = [...userList, newUser];
      KSPDatabase.saveUsers(updated);
      setUserList(updated);
      setShowModal(false);
      onActivityLog('Create User', `Membuat akun user baru: ${formUsername} (Role: ${formRole})`);
      triggerSweetAlert('Akun Dibuat!', `User ${formUsername} telah didaftarkan dengan role ${formRole.toUpperCase()}.`, 'success');
    }
  };

  // Delete User
  const handleDelete = (id: string, username: string) => {
    if (!isAdmin) {
      triggerToast('Bendahara/Anggota dilarang menghapus akun user!', 'error');
      return;
    }
    if (username === 'admin') {
      triggerToast('Akun super admin utama tidak boleh dihapus!', 'error');
      return;
    }

    triggerSweetAlert(
      'Hapus Akun User?',
      `Hapus akses login untuk ${username}? Pengguna ini tidak akan bisa login lagi ke portal ERP KSP.`,
      'warning',
      () => {
        const filtered = userList.filter(u => u.id !== id);
        KSPDatabase.saveUsers(filtered);
        setUserList(filtered);
        onActivityLog('Delete User', `Menghapus akun user ${username}`);
        triggerToast(`Akun ${username} berhasil dihapus`, 'success');
      }
    );
  };

  // Reset password simulation directly
  const handleResetPassword = (username: string) => {
    triggerSweetAlert(
      'Reset Password Akun?',
      `Apakah Anda ingin mereset password untuk user ${username} menjadi default (koperasi123)?`,
      'info',
      () => {
        onActivityLog('Reset Password', `Mereset password user ${username} ke default`);
        triggerToast(`Password ${username} telah berhasil di-reset ke "koperasi123"!`, 'success');
      }
    );
  };

  // Search filter
  const filteredUsers = userList.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
      
      {/* Title & Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-gray-800 tracking-tight">Manajemen Master User & Akses</h2>
          <p className="text-xs text-gray-400 mt-0.5">Atur hak akses login, reset sandi, role, dan mematikan/menghidupkan akun portal.</p>
        </div>
        
        {isAdmin && (
          <button 
            onClick={handleOpenCreate}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs self-start"
            id="btn-tambah-user"
          >
            <UserPlus className="w-4 h-4" />
            Tambah User Akses
          </button>
        )}
      </div>

      {/* Security alert if not admin */}
      {!isAdmin && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />
          <p className="text-xs text-red-700 font-semibold">
            Sebagai {(currentRole || 'user').toUpperCase()}, Anda hanya memiliki izin membaca (read-only) daftar master user. Penambahan, pengeditan, reset password, dan penghapusan akun dilarang.
          </p>
        </div>
      )}

      {/* Search Input */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
          <Search className="w-4 h-4" />
        </span>
        <input 
          type="text" 
          placeholder="Cari berdasarkan Username atau Role..." 
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          className="w-full text-xs pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-100 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400 font-medium"
        />
      </div>

      {/* Users Data Table */}
      <div className="overflow-x-auto border border-gray-100 rounded-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-[10px] uppercase font-mono tracking-wider">
              <th className="py-3 px-4 font-bold">Username Akun</th>
              <th className="py-3 px-4 font-bold">Izin Role</th>
              <th className="py-3 px-4 font-bold">Terakhir Login</th>
              <th className="py-3 px-4 font-bold text-center">Status Akses</th>
              {isAdmin && <th className="py-3 px-4 font-bold text-center">Aksi Administrator</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-xs">
            {paginatedUsers.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-gray-400 font-medium">
                  Tidak ada akun user yang ditemukan.
                </td>
              </tr>
            ) : (
              paginatedUsers.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50/20 transition-colors">
                  
                  {/* Username */}
                  <td className="py-3.5 px-4 font-bold text-gray-700 capitalize">
                    {u.username}
                  </td>

                  {/* Role with style */}
                  <td className="py-3.5 px-4">
                    <span className={`inline-block text-[10px] font-bold font-mono px-2 py-0.5 rounded uppercase ${
                      u.role === 'admin'
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : u.role === 'bendahara'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>
                      {u.role}
                    </span>
                  </td>

                  {/* Last Login */}
                  <td className="py-3.5 px-4 font-mono text-gray-400">
                    {u.lastLogin}
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4 text-center">
                    <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      u.status === 'aktif'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {u.status}
                    </span>
                  </td>

                  {/* Admin Actions */}
                  {isAdmin && (
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button 
                          onClick={() => handleResetPassword(u.username)}
                          className="p-1.5 hover:bg-amber-50 rounded text-amber-600 hover:text-amber-800 transition-colors cursor-pointer"
                          title="Reset Password Akun"
                        >
                          <Key className="w-4 h-4" />
                        </button>
                        
                        <button 
                          onClick={() => handleOpenEdit(u)}
                          className="p-1.5 hover:bg-emerald-50 rounded text-emerald-600 hover:text-emerald-800 transition-colors cursor-pointer"
                          title="Ubah Role / Status"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        
                        <button 
                          onClick={() => handleDelete(u.id, u.username)}
                          className="p-1.5 hover:bg-red-50 rounded text-red-600 hover:text-red-800 transition-colors cursor-pointer"
                          title="Hapus Akun User"
                          disabled={u.username === 'admin'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  )}

                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-gray-100 pt-4 text-xs">
          <span className="text-gray-400 font-medium">Menampilkan {(currentPage-1)*itemsPerPage+1} - {Math.min(currentPage*itemsPerPage, filteredUsers.length)} dari {filteredUsers.length} user</span>
          <div className="flex gap-1">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-gray-600" />
            </button>
            <span className="px-4 py-2 border border-gray-200 rounded-lg bg-emerald-50 text-emerald-700 font-bold font-mono">
              {currentPage}
            </span>
            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ArrowRight className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
      )}

      {/* USER MODAL FORM */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-md overflow-hidden flex flex-col">
            
            {/* Header */}
            <div className="bg-emerald-800 text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm tracking-tight">{editingId ? 'Atur Hak Akses Akun' : 'Daftarkan User Akses Baru'}</h3>
                <p className="text-[11px] text-emerald-200 mt-0.5">Konfigurasi hak login portal ERP Simpan Pinjam.</p>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="text-white hover:text-emerald-200 p-1 rounded-lg hover:bg-emerald-700/50 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="p-6 space-y-4">
              
              {/* Username */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Username Login</label>
                <input 
                  type="text" 
                  required
                  disabled={!!editingId}
                  placeholder="budi_ksp (tanpa spasi)"
                  value={formUsername}
                  onChange={(e) => setFormUsername(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-semibold font-mono disabled:bg-gray-50"
                />
              </div>

              {/* Password for new users */}
              {!editingId && (
                <div className="space-y-1.5 relative">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Kata Sandi (Password)</label>
                  <div className="relative">
                    <input 
                      type={showPassword ? 'text' : 'password'} 
                      required
                      placeholder="Masukkan sandi kuat"
                      value={formPassword}
                      onChange={(e) => setFormPassword(e.target.value)}
                      className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono pr-10"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {/* Role */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Izin Role Sistem</label>
                <select 
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value as any)}
                  className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-semibold"
                >
                  <option value="admin">Administrator (Akses Penuh)</option>
                  <option value="bendahara">Bendahara (Transaksi & Kas)</option>
                  <option value="anggota">Anggota Koperasi (Portofolio Pribadi)</option>
                </select>
              </div>

              {/* Status */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Status Akses Akun</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                    <input 
                      type="radio" 
                      name="form-status-user" 
                      checked={formStatus === 'aktif'}
                      onChange={() => setFormStatus('aktif')}
                    />
                    Aktif (Diberikan Akses)
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                    <input 
                      type="radio" 
                      name="form-status-user" 
                      checked={formStatus === 'nonaktif'}
                      onChange={() => setFormStatus('nonaktif')}
                    />
                    Nonaktif (Blokir Akses)
                  </label>
                </div>
              </div>

              {/* Footer */}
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
                  Simpan Akses
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
