import { 
  User, Anggota, Simpanan, JenisPinjaman, Pinjaman, 
  Angsuran, Kas, Approval, ActivityLog, Notification, SystemSettings, UserRole
} from '../types';

export const formatIDR = (val: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(val);
};

// Helper to load or initialize from localStorage
export const getLocalData = <T>(key: string, initial: T): T => {
  if (typeof window === 'undefined') return initial;
  const saved = localStorage.getItem(`ksp_erp_${key}`);
  return saved ? JSON.parse(saved) : initial;
};

export const saveLocalData = <T>(key: string, data: T): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(`ksp_erp_${key}`, JSON.stringify(data));
  }
};

// Initial system configurations
const defaultSettings: SystemSettings = {
  namaKoperasi: 'Koperasi Simpan Pinjam Sejahtera Mulia',
  bungaPinjamanDefault: 1.5, // 1.5% per bulan
  dendaPerHariPersen: 0.1, // 0.1% dari angsuran per hari keterlambatan
  minSimpananSukarela: 10000,
  alamatKoperasi: 'Jl. Sudirman No. 45, Jakarta Pusat, Indonesia'
};

// Initial Users representing different roles
const defaultUsers: User[] = [
  { id: 'usr-1', username: 'admin', nama: 'Administrator KSP', role: 'admin', status: 'aktif', lastLogin: '2026-07-10 18:30' },
  { id: 'usr-2', username: 'bendahara', nama: 'Bendahara Utama', role: 'bendahara', status: 'aktif', lastLogin: '2026-07-10 19:15' },
  { id: 'usr-3', username: 'budi_anggota', nama: 'Budi Santoso', role: 'anggota', status: 'aktif', lastLogin: '2026-07-10 14:05' },
  { id: 'usr-4', username: 'siti_anggota', nama: 'Siti Rahmawati', role: 'anggota', status: 'aktif', lastLogin: '2026-07-10 11:20' },
  { id: 'usr-5', username: 'andi_anggota', nama: 'Andi Wijaya', role: 'anggota', status: 'aktif', lastLogin: '2026-07-09 10:00' }
];

// Initial Anggota
const defaultAnggota: Anggota[] = [
  {
    id: 'ang-1',
    nomorAnggota: 'ANG-0001',
    nik: '3171012345670001',
    nama: 'Budi Santoso',
    jenisKelamin: 'Laki-laki',
    tempatLahir: 'Jakarta',
    tanggalLahir: '1985-05-12',
    alamat: 'Jl. Kemang Timur No. 12, Mampang, Jakarta Selatan',
    noHp: '081234567890',
    email: 'budi.santoso@email.com',
    pekerjaan: 'Karyawan Swasta',
    tanggalBergabung: '2024-01-15',
    status: 'Aktif',
    foto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    userId: 'usr-3'
  },
  {
    id: 'ang-2',
    nomorAnggota: 'ANG-0002',
    nik: '3171012345670002',
    nama: 'Siti Rahmawati',
    jenisKelamin: 'Perempuan',
    tempatLahir: 'Bandung',
    tanggalLahir: '1990-08-22',
    alamat: 'Jl. Dago Asri No. 4, Bandung',
    noHp: '085678901234',
    email: 'siti.rahma@email.com',
    pekerjaan: 'Pegawai Negeri Sipil',
    tanggalBergabung: '2024-03-10',
    status: 'Aktif',
    foto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    userId: 'usr-4'
  },
  {
    id: 'ang-3',
    nomorAnggota: 'ANG-0003',
    nik: '3171012345670003',
    nama: 'Andi Wijaya',
    jenisKelamin: 'Laki-laki',
    tempatLahir: 'Surabaya',
    tanggalLahir: '1988-11-05',
    alamat: 'Jl. Dharmahusada No. 18, Surabaya',
    noHp: '081398765432',
    email: 'andi.wijaya@email.com',
    pekerjaan: 'Wiraswasta',
    tanggalBergabung: '2024-06-20',
    status: 'Aktif',
    foto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    userId: 'usr-5'
  }
];

// Initial Simpanan Transactions
const defaultSimpanan: Simpanan[] = [
  { id: 'simp-1', nomorTransaksi: 'TXS-2026-05-001', tanggal: '2026-05-01', anggotaId: 'ang-1', anggotaNama: 'Budi Santoso', jenisSimpanan: 'Pokok', nominal: 1000000, keterangan: 'Simpanan Pokok awal pendaftaran', status: 'Disetujui' },
  { id: 'simp-2', nomorTransaksi: 'TXS-2026-05-002', tanggal: '2026-05-01', anggotaId: 'ang-2', anggotaNama: 'Siti Rahmawati', jenisSimpanan: 'Pokok', nominal: 1000000, keterangan: 'Simpanan Pokok awal pendaftaran', status: 'Disetujui' },
  { id: 'simp-3', nomorTransaksi: 'TXS-2026-05-003', tanggal: '2026-05-01', anggotaId: 'ang-3', anggotaNama: 'Andi Wijaya', jenisSimpanan: 'Pokok', nominal: 1000000, keterangan: 'Simpanan Pokok awal pendaftaran', status: 'Disetujui' },
  
  { id: 'simp-4', nomorTransaksi: 'TXS-2026-06-001', tanggal: '2026-06-10', anggotaId: 'ang-1', anggotaNama: 'Budi Santoso', jenisSimpanan: 'Wajib', nominal: 200000, keterangan: 'Simpanan Wajib Juni 2026', status: 'Disetujui' },
  { id: 'simp-5', nomorTransaksi: 'TXS-2026-06-002', tanggal: '2026-06-11', anggotaId: 'ang-2', anggotaNama: 'Siti Rahmawati', jenisSimpanan: 'Wajib', nominal: 200000, keterangan: 'Simpanan Wajib Juni 2026', status: 'Disetujui' },
  { id: 'simp-6', nomorTransaksi: 'TXS-2026-06-003', tanggal: '2026-06-12', anggotaId: 'ang-3', anggotaNama: 'Andi Wijaya', jenisSimpanan: 'Wajib', nominal: 200000, keterangan: 'Simpanan Wajib Juni 2026', status: 'Disetujui' },
  
  { id: 'simp-7', nomorTransaksi: 'TXS-2026-07-001', tanggal: '2026-07-05', anggotaId: 'ang-1', anggotaNama: 'Budi Santoso', jenisSimpanan: 'Sukarela', nominal: 500000, keterangan: 'Tabungan tambahan sukarela', status: 'Disetujui' },
  { id: 'simp-8', nomorTransaksi: 'TXS-2026-07-002', tanggal: '2026-07-08', anggotaId: 'ang-2', anggotaNama: 'Siti Rahmawati', jenisSimpanan: 'Sukarela', nominal: 300000, keterangan: 'Titipan tabungan sukarela harian', status: 'Disetujui' },
  { id: 'simp-9', nomorTransaksi: 'TXS-2026-07-009', tanggal: '2026-07-10', anggotaId: 'ang-3', anggotaNama: 'Andi Wijaya', jenisSimpanan: 'Sukarela', nominal: 1500000, keterangan: 'Menabung Sukarela', status: 'Pending' }
];

// Initial Loan Products (Jenis Pinjaman)
const defaultJenisPinjaman: JenisPinjaman[] = [
  { id: 'jp-1', kode: 'PJM-PKR', nama: 'Pinjaman Produktif / Modal Usaha', bunga: 1.2, tenor: 12, minimal: 5000000, maksimal: 100000000 },
  { id: 'jp-2', kode: 'PJM-KNS', nama: 'Pinjaman Konsumtif / Multiguna', bunga: 1.5, tenor: 24, minimal: 2000000, maksimal: 50000000 },
  { id: 'jp-3', kode: 'PJM-PND', nama: 'Pinjaman Pendidikan', bunga: 1.0, tenor: 18, minimal: 1000000, maksimal: 30000000 }
];

// Initial Pinjaman
const defaultPinjaman: Pinjaman[] = [
  {
    id: 'pin-1',
    nomorPinjaman: 'TXP-2026-05-001',
    tanggal: '2026-05-15',
    anggotaId: 'ang-1',
    anggotaNama: 'Budi Santoso',
    jenisPinjamanId: 'jp-1',
    jenisPinjamanNama: 'Pinjaman Produktif / Modal Usaha',
    jumlah: 20000000,
    tenor: 12,
    bunga: 1.2,
    angsuranBulanan: 1906667, // (20M/12) + (20M*1.2%) = 1.666.667 + 240.000 = 1.906.667
    jatuhTempo: '2027-05-15',
    status: 'Aktif',
    sisaPinjaman: 16186666 // Sisa setelah bayar 2x angsuran pokok (pokok = 1.666.667 per bulan)
  },
  {
    id: 'pin-2',
    nomorPinjaman: 'TXP-2026-06-001',
    tanggal: '2026-06-01',
    anggotaId: 'ang-2',
    anggotaNama: 'Siti Rahmawati',
    jenisPinjamanId: 'jp-3',
    jenisPinjamanNama: 'Pinjaman Pendidikan',
    jumlah: 10000000,
    tenor: 10,
    bunga: 1.0,
    angsuranBulanan: 1100000, // (10M/10) + (10M*1.0%) = 1M + 100k = 1.1M
    jatuhTempo: '2027-04-01',
    status: 'Aktif',
    sisaPinjaman: 9000000 // Sisa setelah bayar 1x angsuran pokok
  },
  {
    id: 'pin-3',
    nomorPinjaman: 'TXP-2026-07-001',
    tanggal: '2026-07-09',
    anggotaId: 'ang-3',
    anggotaNama: 'Andi Wijaya',
    jenisPinjamanId: 'jp-2',
    jenisPinjamanNama: 'Pinjaman Konsumtif / Multiguna',
    jumlah: 15000000,
    tenor: 12,
    bunga: 1.5,
    angsuranBulanan: 1475000, // (15M/12) + (15M*1.5%) = 1.25M + 225k = 1.475M
    jatuhTempo: '2027-07-09',
    status: 'Pending',
    sisaPinjaman: 15000000
  }
];

// Initial Angsuran
const defaultAngsuran: Angsuran[] = [
  { id: 'ang-pay-1', nomorAngsuran: 'ANG-2026-06-15-001', tanggal: '2026-06-15', pinjamanId: 'pin-1', anggotaNama: 'Budi Santoso', nominal: 1906667, denda: 0, sisa: 18093333, status: 'Lunas' },
  { id: 'ang-pay-2', nomorAngsuran: 'ANG-2026-07-15-001', tanggal: '2026-07-10', pinjamanId: 'pin-1', anggotaNama: 'Budi Santoso', nominal: 1906667, denda: 0, sisa: 16186666, status: 'Lunas' },
  { id: 'ang-pay-3', nomorAngsuran: 'ANG-2026-07-01-001', tanggal: '2026-07-01', pinjamanId: 'pin-2', anggotaNama: 'Siti Rahmawati', nominal: 1100000, denda: 0, sisa: 9000000, status: 'Lunas' }
];

// Initial Kas Ledger
const defaultKas: Kas[] = [
  { id: 'kas-init', jenis: 'Masuk', tanggal: '2026-01-01', kategori: 'Modal Awal', nominal: 250000000, keterangan: 'Kas awal pendirian koperasi', saldoSebelumnya: 0, saldoSetelahnya: 250000000 },
  { id: 'kas-1', jenis: 'Masuk', tanggal: '2026-05-01', kategori: 'Simpanan', nominal: 3000000, keterangan: 'Simpanan Pokok 3 anggota baru (Budi, Siti, Andi)', saldoSebelumnya: 250000000, saldoSetelahnya: 253000000 },
  { id: 'kas-2', jenis: 'Keluar', tanggal: '2026-05-15', kategori: 'Penyaluran Pinjaman', nominal: 20000000, keterangan: 'Disbursment pinjaman modal usaha Budi Santoso', saldoSebelumnya: 253000000, saldoSetelahnya: 233000000 },
  { id: 'kas-3', jenis: 'Keluar', tanggal: '2026-06-01', kategori: 'Penyaluran Pinjaman', nominal: 10000000, keterangan: 'Disbursment pinjaman pendidikan Siti Rahmawati', saldoSebelumnya: 233000000, saldoSetelahnya: 223000000 },
  { id: 'kas-4', jenis: 'Masuk', tanggal: '2026-06-10', kategori: 'Simpanan', nominal: 600000, keterangan: 'Simpanan Wajib Juni 2026 (Budi, Siti, Andi)', saldoSebelumnya: 223000000, saldoSetelahnya: 223600000 },
  { id: 'kas-5', jenis: 'Masuk', tanggal: '2026-06-15', kategori: 'Angsuran', nominal: 1906667, keterangan: 'Angsuran ke-1 pinjaman Budi Santoso', saldoSebelumnya: 223600000, saldoSetelahnya: 225506667 },
  { id: 'kas-6', jenis: 'Masuk', tanggal: '2026-07-01', kategori: 'Angsuran', nominal: 1100000, keterangan: 'Angsuran ke-1 pinjaman Siti Rahmawati', saldoSebelumnya: 225506667, saldoSetelahnya: 226606667 },
  { id: 'kas-7', jenis: 'Masuk', tanggal: '2026-07-05', kategori: 'Simpanan', nominal: 500000, keterangan: 'Simpanan Sukarela Budi Santoso', saldoSebelumnya: 226606667, saldoSetelahnya: 227106667 },
  { id: 'kas-8', jenis: 'Masuk', tanggal: '2026-07-08', kategori: 'Simpanan', nominal: 300000, keterangan: 'Simpanan Sukarela Siti Rahmawati', saldoSebelumnya: 227106667, saldoSetelahnya: 227406667 },
  { id: 'kas-9', jenis: 'Masuk', tanggal: '2026-07-10', kategori: 'Angsuran', nominal: 1906667, keterangan: 'Angsuran ke-2 pinjaman Budi Santoso', saldoSebelumnya: 227406667, saldoSetelahnya: 229313334 }
];

// Initial Approvals
const defaultApprovals: Approval[] = [
  { id: 'appr-1', jenisTransaksi: 'Pinjaman', transaksiId: 'pin-3', anggotaNama: 'Andi Wijaya', nominal: 15000000, tanggalDiajukan: '2026-07-09', status: 'Pending', keterangan: 'Pengajuan Modal Kerja Tambahan' },
  { id: 'appr-2', jenisTransaksi: 'Simpanan', transaksiId: 'simp-9', anggotaNama: 'Andi Wijaya', nominal: 1500000, tanggalDiajukan: '2026-07-10', status: 'Pending', keterangan: 'Simpanan sukarela via m-banking' }
];

// Initial Activity Logs
const defaultLogs: ActivityLog[] = [
  { id: 'log-1', user: 'admin', role: 'admin', action: 'Login Berhasil', tanggal: '2026-07-10 18:30', details: 'IP: 192.168.1.10, User-Agent: Chrome' },
  { id: 'log-2', user: 'bendahara', role: 'bendahara', action: 'Input Angsuran', tanggal: '2026-07-10 10:15', details: 'Mencatat angsuran ke-2 Budi Santoso sejumlah Rp1.906.667' },
  { id: 'log-3', user: 'budi_anggota', role: 'anggota', action: 'Pengajuan Pinjaman', tanggal: '2026-05-10 09:12', details: 'Mengajukan pinjaman produktif senilai Rp20.000.000' },
  { id: 'log-4', user: 'admin', role: 'admin', action: 'Persetujuan Pinjaman', tanggal: '2026-05-15 11:00', details: 'Menyetujui pengajuan pinjaman Budi Santoso' }
];

// Initial Notifications
const defaultNotifications: Notification[] = [
  { id: 'not-1', userRole: 'admin', message: 'Ada pengajuan pinjaman baru dari Andi Wijaya sebesar Rp15.000.000', tanggal: '2026-07-09 16:30', read: false, type: 'warning' },
  { id: 'not-2', userRole: 'bendahara', message: 'Simpanan Sukarela dari Andi Wijaya sebesar Rp1.500.000 menunggu verifikasi', tanggal: '2026-07-10 10:02', read: false, type: 'info' },
  { id: 'not-3', targetUserId: 'usr-3', message: 'Angsuran ke-2 Anda senilai Rp1.906.667 telah lunas diverifikasi', tanggal: '2026-07-10 10:18', read: false, type: 'success' }
];

// Global state holding DB arrays
export class KSPDatabase {
  static getSettings() { return getLocalData<SystemSettings>('settings', defaultSettings); }
  static saveSettings(settings: SystemSettings) { saveLocalData('settings', settings); }

  static getUsers() { return getLocalData<User[]>('users', defaultUsers); }
  static saveUsers(users: User[]) { saveLocalData('users', users); }

  static getAnggota() { return getLocalData<Anggota[]>('anggota', defaultAnggota); }
  static saveAnggota(anggota: Anggota[]) { saveLocalData('anggota', anggota); }

  static getSimpanan() { return getLocalData<Simpanan[]>('simpanan', defaultSimpanan); }
  static saveSimpanan(simpanan: Simpanan[]) { saveLocalData('simpanan', simpanan); }

  static getJenisPinjaman() { return getLocalData<JenisPinjaman[]>('jenis_pinjaman', defaultJenisPinjaman); }
  static saveJenisPinjaman(jp: JenisPinjaman[]) { saveLocalData('jenis_pinjaman', jp); }

  static getPinjaman() { return getLocalData<Pinjaman[]>('pinjaman', defaultPinjaman); }
  static savePinjaman(p: Pinjaman[]) { saveLocalData('pinjaman', p); }

  static getAngsuran() { return getLocalData<Angsuran[]>('angsuran', defaultAngsuran); }
  static saveAngsuran(ang: Angsuran[]) { saveLocalData('angsuran', ang); }

  static getKas() { return getLocalData<Kas[]>('kas', defaultKas); }
  static saveKas(kas: Kas[]) { saveLocalData('kas', kas); }

  static getApprovals() { return getLocalData<Approval[]>('approvals', defaultApprovals); }
  static saveApprovals(app: Approval[]) { saveLocalData('approvals', app); }

  static getLogs() { return getLocalData<ActivityLog[]>('logs', defaultLogs); }
  static saveLogs(logs: ActivityLog[]) { saveLocalData('logs', logs); }

  static getNotifications() { return getLocalData<Notification[]>('notifications', defaultNotifications); }
  static saveNotifications(not: Notification[]) { saveLocalData('notifications', not); }

  // Action Helpers simulating Triggers in Database
  static logActivity(user: string, role: UserRole, action: string, details: string) {
    const logs = this.getLogs();
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      user,
      role,
      action,
      tanggal: new Date().toISOString().replace('T', ' ').substring(0, 16),
      details
    };
    this.saveLogs([newLog, ...logs]);
  }

  static createNotification(message: string, type: 'info' | 'warning' | 'success' | 'error', userRole?: UserRole, targetUserId?: string) {
    const nots = this.getNotifications();
    const newNot: Notification = {
      id: `not-${Date.now()}`,
      userRole,
      targetUserId,
      message,
      tanggal: new Date().toISOString().replace('T', ' ').substring(0, 16),
      read: false,
      type
    };
    this.saveNotifications([newNot, ...nots]);
  }

  // Record an entry in KAS (Cooperative Cash Flow Ledger)
  static addKasEntry(jenis: 'Masuk' | 'Keluar', kategori: string, nominal: number, keterangan: string) {
    const kas = this.getKas();
    const lastEntry = kas[kas.length - 1];
    const saldoSebelumnya = lastEntry ? lastEntry.saldoSetelahnya : 0;
    const saldoSetelahnya = jenis === 'Masuk' ? saldoSebelumnya + nominal : saldoSebelumnya - nominal;

    const newKas: Kas = {
      id: `kas-${Date.now()}`,
      jenis,
      tanggal: new Date().toISOString().substring(0, 10),
      kategori,
      nominal,
      keterangan,
      saldoSebelumnya,
      saldoSetelahnya
    };

    this.saveKas([...kas, newKas]);
  }
}
