import React, { useState } from 'react';
import { Search, UserPlus, Edit2, Trash2, Mail, Phone, MapPin, Briefcase, Calendar, Check, X, ArrowLeft, ArrowRight, Download } from 'lucide-react';
import { KSPDatabase, formatIDR } from '../data/mockData';
import { Anggota } from '../types';

interface MasterAnggotaProps {
  onActivityLog: (action: string, details: string) => void;
  triggerToast: (msg: string, type: 'success' | 'info' | 'error') => void;
  triggerSweetAlert: (title: string, text: string, icon: 'success' | 'warning' | 'error', onConfirm?: () => void) => void;
}

export const MasterAnggota: React.FC<MasterAnggotaProps> = ({ 
  onActivityLog, 
  triggerToast, 
  triggerSweetAlert 
}) => {
  const [anggotaList, setAnggotaList] = useState<Anggota[]>(KSPDatabase.getAnggota());
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGender, setFilterGender] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Form states for Create/Edit Modal
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formNIK, setFormNIK] = useState('');
  const [formNama, setFormNama] = useState('');
  const [formGender, setFormGender] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [formTempatLahir, setFormTempatLahir] = useState('');
  const [formTanggalLahir, setFormTanggalLahir] = useState('');
  const [formAlamat, setFormAlamat] = useState('');
  const [formNoHP, setFormNoHP] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPekerjaan, setFormPekerjaan] = useState('');
  const [formStatus, setFormStatus] = useState<'Aktif' | 'Nonaktif'>('Aktif');

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingId(null);
    setFormNIK('');
    setFormNama('');
    setFormGender('Laki-laki');
    setFormTempatLahir('');
    setFormTanggalLahir('');
    setFormAlamat('');
    setFormNoHP('');
    setFormEmail('');
    setFormPekerjaan('');
    setFormStatus('Aktif');
    setShowModal(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (ang: Anggota) => {
    setEditingId(ang.id);
    setFormNIK(ang.nik);
    setFormNama(ang.nama);
    setFormGender(ang.jenisKelamin);
    setFormTempatLahir(ang.tempatLahir);
    setFormTanggalLahir(ang.tanggalLahir);
    setFormAlamat(ang.alamat);
    setFormNoHP(ang.noHp);
    setFormEmail(ang.email);
    setFormPekerjaan(ang.pekerjaan);
    setFormStatus(ang.status);
    setShowModal(true);
  };

  // Handle Save
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    if (!formNIK || formNIK.length < 16 || isNaN(Number(formNIK))) {
      triggerToast('NIK harus berupa 16 digit angka!', 'error');
      return;
    }
    if (!formNama.trim()) {
      triggerToast('Nama lengkap tidak boleh kosong!', 'error');
      return;
    }
    if (!formNoHP.trim()) {
      triggerToast('Nomor HP tidak boleh kosong!', 'error');
      return;
    }

    if (editingId) {
      // Update
      const updated = anggotaList.map(a => {
        if (a.id === editingId) {
          return {
            ...a,
            nik: formNIK,
            nama: formNama,
            jenisKelamin: formGender,
            tempatLahir: formTempatLahir,
            tanggalLahir: formTanggalLahir,
            alamat: formAlamat,
            noHp: formNoHP,
            email: formEmail,
            pekerjaan: formPekerjaan,
            status: formStatus
          };
        }
        return a;
      });
      KSPDatabase.saveAnggota(updated);
      setAnggotaList(updated);
      setShowModal(false);
      onActivityLog('Update Anggota', `Mengubah biodata anggota ${formNama}`);
      triggerSweetAlert('Berhasil!', `Biodata ${formNama} berhasil diperbarui.`, 'success');
    } else {
      // Create - Automatic member number generation (e.g. ANG-0004)
      const nextNum = String(anggotaList.length + 1).padStart(4, '0');
      const newAnggota: Anggota = {
        id: `ang-${Date.now()}`,
        nomorAnggota: `ANG-${nextNum}`,
        nik: formNIK,
        nama: formNama,
        jenisKelamin: formGender,
        tempatLahir: formTempatLahir,
        tanggalLahir: formTanggalLahir,
        alamat: formAlamat,
        noHp: formNoHP,
        email: formEmail,
        pekerjaan: formPekerjaan,
        tanggalBergabung: new Date().toISOString().substring(0, 10),
        status: formStatus,
        foto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
      };

      const updated = [...anggotaList, newAnggota];
      KSPDatabase.saveAnggota(updated);
      setAnggotaList(updated);
      setShowModal(false);
      onActivityLog('Tambah Anggota', `Mendaftarkan anggota baru bernama ${formNama}`);
      triggerSweetAlert('Sukses!', `${formNama} telah resmi terdaftar sebagai anggota koperasi.`, 'success');
    }
  };

  // Handle Delete
  const handleDelete = (id: string, nama: string) => {
    triggerSweetAlert(
      'Hapus Anggota?',
      `Apakah Anda yakin ingin menghapus data anggota ${nama}? Tindakan ini tidak bisa dibatalkan.`,
      'warning',
      () => {
        const filtered = anggotaList.filter(a => a.id !== id);
        KSPDatabase.saveAnggota(filtered);
        setAnggotaList(filtered);
        onActivityLog('Hapus Anggota', `Menghapus data anggota ${nama}`);
        triggerToast(`Anggota ${nama} berhasil dihapus`, 'success');
      }
    );
  };

  // Filter & Search processing
  const filteredAnggota = anggotaList.filter(ang => {
    const matchSearch = 
      ang.nama.toLowerCase().includes(searchTerm.toLowerCase()) || 
      ang.nomorAnggota.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ang.nik.includes(searchTerm);
    
    const matchGender = filterGender === 'Semua' || ang.jenisKelamin === filterGender;
    const matchStatus = filterStatus === 'Semua' || ang.status === filterStatus;

    return matchSearch && matchGender && matchStatus;
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredAnggota.length / itemsPerPage);
  const paginatedAnggota = filteredAnggota.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Export Simulations
  const handleExportExcel = () => {
    triggerToast('Mengunduh file Excel (Simulasi)...', 'info');
    setTimeout(() => {
      triggerSweetAlert('Ekspor Berhasil', 'File excel_anggota_koperasi.xlsx siap digunakan.', 'success');
    }, 1000);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
      
      {/* Module Title / Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-gray-800 tracking-tight">Manajemen Master Anggota</h2>
          <p className="text-xs text-gray-400 mt-0.5">Kelola data pendaftaran, nomor anggota, biodata, dan status keanggotaan KSP.</p>
        </div>
        
        <div className="flex gap-2 shrink-0">
          <button 
            onClick={handleExportExcel}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Download className="w-4 h-4 text-gray-500" />
            Ekspor Excel
          </button>
          
          <button 
            onClick={handleOpenCreate}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            id="btn-tambah-anggota"
          >
            <UserPlus className="w-4 h-4" />
            Daftar Anggota Baru
          </button>
        </div>
      </div>

      {/* Filters & Search Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
        
        {/* Search */}
        <div className="relative md:col-span-2">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input 
            type="text" 
            placeholder="Cari berdasarkan Nama, No. Anggota, atau NIK..." 
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="w-full text-xs pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400 font-medium"
          />
        </div>

        {/* Filter Gender */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">Gender:</span>
          <select 
            value={filterGender}
            onChange={(e) => { setFilterGender(e.target.value); setCurrentPage(1); }}
            className="flex-1 text-xs bg-white border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-medium"
          >
            <option value="Semua">Semua</option>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
        </div>

        {/* Filter Status */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">Status:</span>
          <select 
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
            className="flex-1 text-xs bg-white border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-medium"
          >
            <option value="Semua">Semua</option>
            <option value="Aktif">Aktif</option>
            <option value="Nonaktif">Nonaktif</option>
          </select>
        </div>

      </div>

      {/* Members Data Table */}
      <div className="overflow-x-auto border border-gray-100 rounded-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-[10px] uppercase font-mono tracking-wider">
              <th className="py-3 px-4 font-bold">Identitas Anggota</th>
              <th className="py-3 px-4 font-bold">Kontak</th>
              <th className="py-3 px-4 font-bold">Pekerjaan</th>
              <th className="py-3 px-4 font-bold">Tgl Bergabung</th>
              <th className="py-3 px-4 font-bold text-center">Status</th>
              <th className="py-3 px-4 font-bold text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-xs">
            {paginatedAnggota.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-gray-400 font-medium">
                  Tidak ditemukan data anggota yang sesuai filter.
                </td>
              </tr>
            ) : (
              paginatedAnggota.map((ang) => (
                <tr key={ang.id} className="hover:bg-gray-50/20 transition-colors">
                  
                  {/* Identitas (Nama, Foto, NIK, No. Anggota) */}
                  <td className="py-3.5 px-4 flex items-center gap-3">
                    <img src={ang.foto} alt={ang.nama} className="w-9 h-9 rounded-full object-cover border border-emerald-100 shadow-2xs" referrerPolicy="no-referrer" />
                    <div>
                      <p className="font-bold text-gray-800 flex items-center gap-1.5">
                        {ang.nama}
                        <span className="text-[9px] bg-emerald-50 text-emerald-800 font-bold px-1.5 py-0.5 rounded font-mono">{ang.nomorAnggota}</span>
                      </p>
                      <p className="text-[10px] text-gray-400 font-mono mt-0.5">NIK: {ang.nik} | {ang.jenisKelamin}</p>
                    </div>
                  </td>

                  {/* Kontak */}
                  <td className="py-3.5 px-4 space-y-0.5">
                    <p className="flex items-center gap-1 text-gray-600 font-medium"><Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" /> {ang.noHp}</p>
                    <p className="flex items-center gap-1 text-gray-400 text-[11px] font-mono"><Mail className="w-3.5 h-3.5 text-gray-300 shrink-0" /> {ang.email}</p>
                  </td>

                  {/* Pekerjaan / Alamat */}
                  <td className="py-3.5 px-4 space-y-0.5">
                    <p className="flex items-center gap-1 text-gray-600 font-medium"><Briefcase className="w-3.5 h-3.5 text-gray-400 shrink-0" /> {ang.pekerjaan}</p>
                    <p className="flex items-center gap-1 text-gray-400 text-[11px] truncate max-w-[150px]"><MapPin className="w-3.5 h-3.5 text-gray-300 shrink-0" /> {ang.alamat}</p>
                  </td>

                  {/* Tanggal Bergabung */}
                  <td className="py-3.5 px-4 font-mono text-gray-500">
                    <p className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" /> {ang.tanggalBergabung}</p>
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4 text-center">
                    <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      ang.status === 'Aktif'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {ang.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button 
                        onClick={() => handleOpenEdit(ang)}
                        className="p-1.5 hover:bg-emerald-50 rounded text-emerald-600 hover:text-emerald-800 transition-colors cursor-pointer"
                        title="Edit Biodata"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      
                      <button 
                        onClick={() => handleDelete(ang.id, ang.nama)}
                        className="p-1.5 hover:bg-red-50 rounded text-red-600 hover:text-red-800 transition-colors cursor-pointer"
                        title="Hapus Anggota"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>

                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-gray-100 pt-4 text-xs">
          <span className="text-gray-400 font-medium">Menampilkan {(currentPage-1)*itemsPerPage+1} - {Math.min(currentPage*itemsPerPage, filteredAnggota.length)} dari {filteredAnggota.length} anggota</span>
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

      {/* CREATE & EDIT FORM MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="bg-emerald-800 text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm tracking-tight">{editingId ? 'Edit Biodata Anggota' : 'Daftar Pendaftaran Anggota Baru'}</h3>
                <p className="text-[11px] text-emerald-200 mt-0.5">Isi seluruh informasi dengan akurat untuk verifikasi berkas koperasi.</p>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="text-white hover:text-emerald-200 p-1 rounded-lg hover:bg-emerald-700/50 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-4">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* NIK */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">NIK (Nomor Induk Kependudukan)</label>
                  <input 
                    type="text" 
                    required
                    maxLength={16}
                    placeholder="3171xxxxxxxxxxxx"
                    value={formNIK}
                    onChange={(e) => setFormNIK(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium font-mono"
                  />
                </div>

                {/* Nama Lengkap */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Nama Lengkap Sesuai KTP</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Contoh: Budi Santoso"
                    value={formNama}
                    onChange={(e) => setFormNama(e.target.value)}
                    className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
                  />
                </div>

                {/* Gender */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Jenis Kelamin</label>
                  <select 
                    value={formGender}
                    onChange={(e) => setFormGender(e.target.value as any)}
                    className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>

                {/* Pekerjaan */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Pekerjaan Utama</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Contoh: Karyawan Swasta, Wiraswasta"
                    value={formPekerjaan}
                    onChange={(e) => setFormPekerjaan(e.target.value)}
                    className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
                  />
                </div>

                {/* Tempat Lahir */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Tempat Lahir</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Contoh: Jakarta"
                    value={formTempatLahir}
                    onChange={(e) => setFormTempatLahir(e.target.value)}
                    className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
                  />
                </div>

                {/* Tanggal Lahir */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Tanggal Lahir</label>
                  <input 
                    type="date" 
                    required
                    value={formTanggalLahir}
                    onChange={(e) => setFormTanggalLahir(e.target.value)}
                    className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium font-mono"
                  />
                </div>

                {/* Nomor HP */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Nomor HP / WhatsApp Aktif</label>
                  <input 
                    type="text" 
                    required
                    placeholder="08xxxxxxxxxx"
                    value={formNoHP}
                    onChange={(e) => setFormNoHP(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium font-mono"
                  />
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Alamat Email</label>
                  <input 
                    type="email" 
                    required
                    placeholder="budi@example.com"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium font-mono"
                  />
                </div>

              </div>

              {/* Alamat Lengkap */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Alamat Lengkap Domisili KTP</label>
                <textarea 
                  rows={3}
                  required
                  placeholder="Jl. Raya Kebagusan No. 10, RT 01/RW 02..."
                  value={formAlamat}
                  onChange={(e) => setFormAlamat(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
                />
              </div>

              {/* Status Keanggotaan */}
              {editingId && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Status Keanggotaan</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                      <input 
                        type="radio" 
                        name="status-anggota" 
                        checked={formStatus === 'Aktif'}
                        onChange={() => setFormStatus('Aktif')}
                        className="text-emerald-600 focus:ring-emerald-500"
                      />
                      Aktif (Verifikasi Penuh)
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                      <input 
                        type="radio" 
                        name="status-anggota" 
                        checked={formStatus === 'Nonaktif'}
                        onChange={() => setFormStatus('Nonaktif')}
                        className="text-emerald-600 focus:ring-emerald-500"
                      />
                      Nonaktif / Ditangguhkan
                    </label>
                  </div>
                </div>
              )}

              {/* Modal Footer / Actions */}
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
                  Simpan Data
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
