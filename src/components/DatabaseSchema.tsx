import React, { useState } from 'react';
import { Database, FileCode2, Copy, Sparkles, Check, Server, Landmark } from 'lucide-react';

export const DatabaseSchema: React.FC = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const triggerCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const sqlSchema = `--- ==========================================
--- KSP MODERN ERP DATABASE SCHEMA (PostgreSQL)
--- ==========================================

-- 1. Users & Credentials
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nama VARCHAR(150) NOT NULL,
    role VARCHAR(20) CHECK (role IN ('admin', 'bendahara', 'anggota')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Anggota Cooperative Profile
CREATE TABLE anggota (
    id VARCHAR(50) PRIMARY KEY,
    nomor_anggota VARCHAR(50) UNIQUE NOT NULL,
    nama VARCHAR(150) NOT NULL,
    jenis_kelamin VARCHAR(20) CHECK (jenis_kelamin IN ('Laki-laki', 'Perempuan')),
    alamat TEXT,
    no_hp VARCHAR(30) NOT NULL,
    pekerjaan VARCHAR(100),
    tanggal_bergabung DATE NOT NULL,
    status VARCHAR(25) DEFAULT 'Aktif'
);

-- 3. Savings Configuration
CREATE TABLE jenis_simpanan (
    id SERIAL PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    is_wajib BOOLEAN DEFAULT FALSE,
    nominal_default NUMERIC(15, 2) DEFAULT 0.00
);

-- 4. Savings Transactions Log
CREATE TABLE simpanan (
    id VARCHAR(50) PRIMARY KEY,
    nomor_transaksi VARCHAR(100) UNIQUE NOT NULL,
    tanggal DATE NOT NULL,
    anggota_id VARCHAR(50) REFERENCES anggota(id) ON DELETE CASCADE,
    jenis_simpanan VARCHAR(30) NOT NULL,
    nominal NUMERIC(15, 2) NOT NULL,
    keterangan TEXT,
    status VARCHAR(20) DEFAULT 'Disetujui'
);

-- 5. Loan Catalogue Products
CREATE TABLE jenis_pinjaman (
    id VARCHAR(50) PRIMARY KEY,
    kode VARCHAR(20) UNIQUE NOT NULL,
    nama VARCHAR(150) NOT NULL,
    bunga NUMERIC(5, 2) NOT NULL, -- monthly flat interest
    tenor INTEGER NOT NULL, -- duration in months
    minimal NUMERIC(15, 2) NOT NULL,
    maksimal NUMERIC(15, 2) NOT NULL
);

-- 6. Loans Active Contracts
CREATE TABLE pinjaman (
    id VARCHAR(50) PRIMARY KEY,
    nomor_pinjaman VARCHAR(100) UNIQUE NOT NULL,
    tanggal DATE NOT NULL,
    anggota_id VARCHAR(50) REFERENCES anggota(id),
    jenis_pinjaman_id VARCHAR(50) REFERENCES jenis_pinjaman(id),
    jumlah NUMERIC(15, 2) NOT NULL,
    tenor INTEGER NOT NULL,
    bunga NUMERIC(5, 2) NOT NULL,
    angsuran_bulanan NUMERIC(15, 2) NOT NULL,
    sisa_pinjaman NUMERIC(15, 2) NOT NULL,
    jatuh_tempo DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'Aktif'
);

-- 7. Installment Payments Log
CREATE TABLE angsuran (
    id VARCHAR(50) PRIMARY KEY,
    nomor_angsuran VARCHAR(100) UNIQUE NOT NULL,
    tanggal DATE NOT NULL,
    pinjaman_id VARCHAR(50) REFERENCES pinjaman(id),
    nominal NUMERIC(15, 2) NOT NULL,
    denda NUMERIC(15, 2) DEFAULT 0.00,
    sisa NUMERIC(15, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'Lunas'
);

-- 8. Ledger Cash Book (Jurnal Umum)
CREATE TABLE kas (
    id SERIAL PRIMARY KEY,
    tanggal DATE NOT NULL,
    jenis VARCHAR(10) CHECK (jenis IN ('Masuk', 'Keluar')),
    kategori VARCHAR(100) NOT NULL,
    nominal NUMERIC(15, 2) NOT NULL,
    saldo_setelahnya NUMERIC(15, 2) NOT NULL,
    keterangan TEXT
);

-- 9. Approvals Queue
CREATE TABLE approvals (
    id VARCHAR(50) PRIMARY KEY,
    jenis_transaksi VARCHAR(20) CHECK (jenis_transaksi IN ('Simpanan', 'Pinjaman')),
    transaksi_id VARCHAR(50) NOT NULL,
    anggota_nama VARCHAR(150) NOT NULL,
    nominal NUMERIC(15, 2) NOT NULL,
    tanggal_diajukan DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'Pending',
    keterangan TEXT
);

-- 10. Audit Logs
CREATE TABLE activity_logs (
    id SERIAL PRIMARY KEY,
    tanggal TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id VARCHAR(50) NOT NULL,
    role VARCHAR(20) NOT NULL,
    action VARCHAR(100) NOT NULL,
    details TEXT
);`;

  const appsScriptCode = `/* =========================================================================
   GOOGLE APPS SCRIPT (GAS) - DATABASE CONNECTOR WEB APP FOR KSP ERP
   =========================================================================
   TUTORIAL PENGGUNAAN:
   1. Buat Google Sheets baru. Beri nama sheet "KSP_DATABASE".
   2. Buat tab sheet: users, anggota, simpanan, pinjaman, angsuran, kas, approvals
   3. Buka menu Ekstensi -> Apps Script.
   4. Salin kode di bawah ini ke editor Apps Script.
   5. Klik "Terapkan" -> "Penerapan Baru" -> Pilih Jenis: Web App.
   6. Akses: "Siapa saja" (Anyone), klik Terapkan. Salin URL Web App yang dihasilkan!
*/

const SPREADSHEET_ID = "MASUKKAN_SPREADSHEET_ID_ANDA_DISINI";

function doGet(e) {
  const action = e.parameter.action;
  const sheetName = e.parameter.table;
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  
  if (action === "read") {
    const sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      return jsonResponse({ status: "error", message: "Tabel " + sheetName + " tidak ditemukan" });
    }
    const data = getRowsData(sheet);
    return jsonResponse({ status: "success", data: data });
  }
  
  return jsonResponse({ status: "error", message: "Aksi tidak dikenali" });
}

function doPost(e) {
  try {
    const params = JSON.parse(e.postData.contents);
    const action = params.action;
    const sheetName = params.table;
    const rowData = params.data;
    
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(sheetName);
    
    if (!sheet) {
      return jsonResponse({ status: "error", message: "Tabel " + sheetName + " tidak ditemukan" });
    }
    
    if (action === "insert") {
      const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
      const newRow = headers.map(header => rowData[header] || "");
      sheet.appendRow(newRow);
      return jsonResponse({ status: "success", message: "Data berhasil disimpan" });
    }
    
    return jsonResponse({ status: "error", message: "Aksi post tidak dikenali" });
  } catch (error) {
    return jsonResponse({ status: "error", message: error.toString() });
  }
}

function getRowsData(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const rows = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
  
  return rows.map(row => {
    const obj = {};
    headers.forEach((header, i) => {
      obj[header] = row[i];
    });
    return obj;
  });
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}`;

  return (
    <div className="space-y-6">
      
      {/* Intro visual banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-slate-900 text-white p-6 rounded-2xl border border-emerald-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <span className="text-[10px] bg-emerald-500/30 text-emerald-300 font-extrabold px-3 py-1 rounded-full uppercase font-mono tracking-wider">
              System Analyst & Database Architect
            </span>
            <h1 className="text-lg md:text-xl font-extrabold tracking-tight flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-400" />
              Integrasi Database & Blueprint Skema Relasional
            </h1>
            <p className="text-xs text-emerald-100 max-w-2xl">
              Kami merancang arsitektur database terpadu untuk Koperasi Simpan Pinjam. Anda dapat menggunakan skema SQL siap pakai untuk PostgreSQL / MySQL, atau memanfaatkan integrasi tanpa server Google Sheets + Google Apps Script (GAS) seperti yang direncanakan.
            </p>
          </div>
          <Server className="w-12 h-12 text-emerald-500/20 shrink-0" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* SQL Blueprint */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h3 className="font-extrabold text-gray-800 text-sm">Skema Tabel SQL Relasional (PostgreSQL)</h3>
              <p className="text-[11px] text-gray-400">Gunakan untuk Drizzle ORM, Supabase, Neon, atau database VPS.</p>
            </div>
            <button 
              onClick={() => triggerCopy(sqlSchema, 'sql')}
              className="bg-gray-50 hover:bg-gray-100 text-gray-600 border border-gray-200 text-xs font-bold px-3 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
            >
              {copiedId === 'sql' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedId === 'sql' ? 'Tersalin' : 'Salin SQL'}
            </button>
          </div>

          <div className="bg-slate-900 rounded-xl p-4 overflow-x-auto border border-slate-800 max-h-[350px]">
            <pre className="text-[10px] font-mono text-slate-200 leading-relaxed">
              <code>{sqlSchema}</code>
            </pre>
          </div>
        </div>

        {/* GAS Sheets Proxy */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h3 className="font-extrabold text-gray-800 text-sm">Google Apps Script (GAS) Web API</h3>
              <p className="text-[11px] text-gray-400">Jembatan CRUD instan dari aplikasi React ke Google Sheets.</p>
            </div>
            <button 
              onClick={() => triggerCopy(appsScriptCode, 'gas')}
              className="bg-gray-50 hover:bg-gray-100 text-gray-600 border border-gray-200 text-xs font-bold px-3 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
            >
              {copiedId === 'gas' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedId === 'gas' ? 'Tersalin' : 'Salin Script'}
            </button>
          </div>

          <div className="bg-slate-900 rounded-xl p-4 overflow-x-auto border border-slate-800 max-h-[350px]">
            <pre className="text-[10px] font-mono text-emerald-300 leading-relaxed">
              <code>{appsScriptCode}</code>
            </pre>
          </div>
        </div>

      </div>

      {/* Tutorial Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
        <h3 className="font-extrabold text-gray-800 text-sm flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          Cara Menghubungkan Aplikasi Ini ke Spreadsheet & Google Apps Script
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs text-gray-500 leading-relaxed">
          <div className="p-4 bg-gray-50 rounded-xl space-y-2 border border-gray-100">
            <p className="font-bold text-gray-800 flex items-center gap-1.5">
              <span className="w-5 h-5 bg-emerald-600 text-white rounded-full flex items-center justify-center font-mono font-bold text-[10px]">1</span>
              Siapkan Sheet
            </p>
            <p className="text-[11px]">
              Buat Spreadsheet baru di Google Drive Anda. Ambil ID unik yang ada pada URL browser Anda (antara <code className="bg-gray-100 px-1 py-0.5 rounded text-red-600 font-mono">/d/</code> dan <code className="bg-gray-100 px-1 py-0.5 rounded text-red-600 font-mono">/edit</code>).
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl space-y-2 border border-gray-100">
            <p className="font-bold text-gray-800 flex items-center gap-1.5">
              <span className="w-5 h-5 bg-emerald-600 text-white rounded-full flex items-center justify-center font-mono font-bold text-[10px]">2</span>
              Deploy Apps Script
            </p>
            <p className="text-[11px]">
              Tempel salinan kode di atas ke editor Apps Script Anda. Ganti <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-emerald-700">SPREADSHEET_ID</code> dengan milik Anda, simpan, lalu deploy sebagai Web App yang dapat diakses siapa saja.
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl space-y-2 border border-gray-100">
            <p className="font-bold text-gray-800 flex items-center gap-1.5">
              <span className="w-5 h-5 bg-emerald-600 text-white rounded-full flex items-center justify-center font-mono font-bold text-[10px]">3</span>
              Hubungkan API React
            </p>
            <p className="text-[11px]">
              Di React Anda, Anda cukup memanggil URL Web App GAS tersebut menggunakan standar fetch API <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">fetch(url, {'{'}method: "POST", body: ...{'}'})</code> untuk menyimpan data langsung dari web ERP ini ke Spreadsheet!
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
