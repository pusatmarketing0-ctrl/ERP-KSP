import React, { useState } from 'react';
import { Check, X, FileCheck2, ShieldCheck, Clock, Sparkles } from 'lucide-react';
import { KSPDatabase, formatIDR } from '../data/mockData';
import { Approval } from '../types';

interface ApprovalSectionProps {
  onActivityLog: (action: string, details: string) => void;
  triggerToast: (msg: string, type: 'success' | 'info' | 'error') => void;
  triggerSweetAlert: (title: string, text: string, icon: 'success' | 'warning' | 'error', onConfirm?: () => void) => void;
}

export const ApprovalSection: React.FC<ApprovalSectionProps> = ({
  onActivityLog,
  triggerToast,
  triggerSweetAlert
}) => {
  const [approvals, setApprovals] = useState<Approval[]>(KSPDatabase.getApprovals());

  const handleExecute = (appr: Approval, action: 'Disetujui' | 'Ditolak') => {
    const confirmationText = action === 'Disetujui' 
      ? `Apakah Anda setuju untuk MEMVERIFIKASI dan MENYALURKAN dana sebesar ${formatIDR(appr.nominal)} untuk ${appr.anggotaNama}?`
      : `Apakah Anda yakin ingin MENOLAK pengajuan dari ${appr.anggotaNama}?`;

    triggerSweetAlert(
      action === 'Disetujui' ? 'Setujui Pengajuan?' : 'Tolak Pengajuan?',
      confirmationText,
      action === 'Disetujui' ? 'info' : 'warning',
      () => {
        // 1. Update Approval status
        const updatedApprs = approvals.map(a => {
          if (a.id === appr.id) return { ...a, status: action };
          return a;
        });
        KSPDatabase.saveApprovals(updatedApprs);
        setApprovals(updatedApprs);

        // 2. Update the actual child records (Simpanan / Pinjaman)
        if (appr.jenisTransaksi === 'Simpanan') {
          const simps = KSPDatabase.getSimpanan();
          const updatedSimps = simps.map(s => {
            if (s.id === appr.transaksiId) return { ...s, status: action };
            return s;
          });
          KSPDatabase.saveSimpanan(updatedSimps);

          if (action === 'Disetujui') {
            const simpTx = simps.find(s => s.id === appr.transaksiId);
            KSPDatabase.addKasEntry('Masuk', 'Simpanan', appr.nominal, `Penerimaan setoran disetujui untuk ${appr.anggotaNama}`);
            KSPDatabase.createNotification(`Setoran tabungan Sukarela Anda sebesar ${formatIDR(appr.nominal)} telah disetujui!`, 'success', undefined, 'usr-3');
          }
        } else if (appr.jenisTransaksi === 'Pinjaman') {
          const pins = KSPDatabase.getPinjaman();
          const updatedPins = pins.map(p => {
            if (p.id === appr.transaksiId) return { ...p, status: action === 'Disetujui' ? ('Aktif' as const) : ('Ditolak' as const) };
            return p;
          });
          KSPDatabase.savePinjaman(updatedPins);

          if (action === 'Disetujui') {
            KSPDatabase.addKasEntry('Keluar', 'Penyaluran Pinjaman', appr.nominal, `Pencairan dana kredit produktif disetujui untuk ${appr.anggotaNama}`);
            KSPDatabase.createNotification(`Pengajuan pinjaman Anda senilai ${formatIDR(appr.nominal)} telah disetujui & dicairkan!`, 'success', undefined, 'usr-3');
          }
        }

        onActivityLog(
          action === 'Disetujui' ? 'Approve Transaksi' : 'Reject Transaksi',
          `Mengeksekusi status ${action} untuk ${appr.jenisTransaksi} ${appr.anggotaNama} sejumlah ${formatIDR(appr.nominal)}`
        );

        triggerToast(`Pengajuan berhasil di-${action.toLowerCase()}`, 'success');
      }
    );
  };

  const pendingList = approvals.filter(a => a.status === 'Pending');
  const processedList = approvals.filter(a => a.status !== 'Pending');

  return (
    <div className="space-y-6">
      
      {/* Pending Approvals Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-gray-800 tracking-tight flex items-center gap-1.5">
            <Clock className="w-5 h-5 text-amber-500" />
            Menunggu Persetujuan Anda ({pendingList.length})
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">Analisis pengajuan simpanan, pinjaman, dan verifikasi mutasi berkas keuangan.</p>
        </div>

        <div className="space-y-4">
          {pendingList.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-xs flex flex-col items-center gap-2">
              <ShieldCheck className="w-12 h-12 text-emerald-200 animate-bounce" />
              <p className="font-bold text-gray-700">Semua Pengajuan Bersih!</p>
              <p className="text-gray-400">Belum ada pengajuan transaksi baru yang membutuhkan tindakan Anda.</p>
            </div>
          ) : (
            pendingList.map((appr) => (
              <div key={appr.id} className="p-4 bg-gray-50/50 border border-gray-100 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-emerald-300 transition-colors">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono uppercase ${
                      appr.jenisTransaksi === 'Pinjaman' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                    }`}>
                      {appr.jenisTransaksi}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono font-bold">Diajukan: {appr.tanggalDiajukan}</span>
                  </div>
                  <h4 className="font-extrabold text-gray-800 text-sm">{appr.anggotaNama}</h4>
                  <p className="text-xs text-gray-400 font-medium">Uraian: {appr.keterangan || 'Mutasi Keuangan portal'}</p>
                  <p className="text-sm font-extrabold text-emerald-600 font-mono">{formatIDR(appr.nominal)}</p>
                </div>

                <div className="flex gap-2 shrink-0 self-end md:self-center">
                  <button 
                    onClick={() => handleExecute(appr, 'Ditolak')}
                    className="bg-white border border-red-200 hover:bg-red-50 text-red-600 font-bold text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    Tolak
                  </button>
                  <button 
                    onClick={() => handleExecute(appr, 'Disetujui')}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-1 cursor-pointer shadow-xs"
                  >
                    <Check className="w-4 h-4" />
                    Setujui & Cairkan
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* History of Approvals */}
      {processedList.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-gray-800 tracking-tight flex items-center gap-1.5">
              <FileCheck2 className="w-5 h-5 text-gray-500" />
              Histori Keputusan Pengurus Koperasi
            </h2>
          </div>

          <div className="overflow-x-auto border border-gray-50 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 text-[10px] uppercase font-mono tracking-wider">
                  <th className="py-2.5 px-4 font-bold">Jenis</th>
                  <th className="py-2.5 px-4 font-bold">Anggota</th>
                  <th className="py-2.5 px-4 font-bold text-right">Nominal</th>
                  <th className="py-2.5 px-4 font-bold">Tanggal</th>
                  <th className="py-2.5 px-4 font-bold text-center">Status Keputusan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-xs">
                {processedList.map((appr) => (
                  <tr key={appr.id}>
                    <td className="py-3 px-4 font-bold font-mono text-gray-600 uppercase">{appr.jenisTransaksi}</td>
                    <td className="py-3 px-4 font-bold text-gray-800">{appr.anggotaNama}</td>
                    <td className="py-3 px-4 font-bold font-mono text-right text-gray-700">{formatIDR(appr.nominal)}</td>
                    <td className="py-3 px-4 font-mono text-gray-400">{appr.tanggalDiajukan}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block text-[9px] font-bold px-2.5 py-0.5 rounded-full ${
                        appr.status === 'Disetujui'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {appr.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
