export type UserRole = 'admin' | 'bendahara' | 'anggota';

export interface User {
  id: string;
  username: string;
  nama: string;
  role: UserRole;
  status: 'aktif' | 'nonaktif';
  lastLogin: string;
}

export interface Anggota {
  id: string;
  nomorAnggota: string;
  nik: string;
  nama: string;
  jenisKelamin: 'Laki-laki' | 'Perempuan';
  tempatLahir: string;
  tanggalLahir: string;
  alamat: string;
  noHp: string;
  email: string;
  pekerjaan: string;
  tanggalBergabung: string;
  status: 'Aktif' | 'Nonaktif';
  foto: string;
  userId?: string; // Menghubungkan ke tabel users jika ada akun
}

export interface Simpanan {
  id: string;
  nomorTransaksi: string;
  tanggal: string;
  anggotaId: string;
  anggotaNama: string;
  jenisSimpanan: 'Pokok' | 'Wajib' | 'Sukarela';
  nominal: number;
  keterangan: string;
  status: 'Pending' | 'Disetujui' | 'Ditolak';
}

export interface JenisPinjaman {
  id: string;
  kode: string;
  nama: string;
  bunga: number; // persentase per tahun atau bulan
  tenor: number; // pilihan tenor default (bulan)
  minimal: number;
  maksimal: number;
}

export interface Pinjaman {
  id: string;
  nomorPinjaman: string;
  tanggal: string;
  anggotaId: string;
  anggotaNama: string;
  jenisPinjamanId: string;
  jenisPinjamanNama: string;
  jumlah: number;
  tenor: number; // bulan
  bunga: number; // % per bulan
  angsuranBulanan: number;
  jatuhTempo: string;
  status: 'Pending' | 'Aktif' | 'Lunas' | 'Ditolak';
  sisaPinjaman: number;
}

export interface Angsuran {
  id: string;
  nomorAngsuran: string;
  tanggal: string;
  pinjamanId: string;
  anggotaNama: string;
  nominal: number;
  denda: number;
  sisa: number; // sisa pinjaman setelah angsuran ini
  status: 'Lunas' | 'Pending';
}

export interface Kas {
  id: string;
  jenis: 'Masuk' | 'Keluar';
  tanggal: string;
  kategori: string;
  nominal: number;
  keterangan: string;
  saldoSebelumnya: number;
  saldoSetelahnya: number;
}

export interface Approval {
  id: string;
  jenisTransaksi: 'Simpanan' | 'Pinjaman' | 'Penarikan';
  transaksiId: string;
  anggotaNama: string;
  nominal: number;
  tanggalDiajukan: string;
  status: 'Pending' | 'Disetujui' | 'Ditolak';
  keterangan?: string;
}

export interface ActivityLog {
  id: string;
  user: string;
  role: UserRole;
  action: string;
  tanggal: string;
  details: string;
}

export interface Notification {
  id: string;
  userRole?: UserRole;
  targetUserId?: string;
  message: string;
  tanggal: string;
  read: boolean;
  type: 'info' | 'warning' | 'success' | 'error';
}

export interface SystemSettings {
  namaKoperasi: string;
  bungaPinjamanDefault: number;
  dendaPerHariPersen: number;
  minSimpananSukarela: number;
  alamatKoperasi: string;
}
