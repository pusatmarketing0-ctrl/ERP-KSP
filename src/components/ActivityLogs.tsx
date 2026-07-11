import React, { useState } from 'react';
import { History, Search, RefreshCw, Trash2 } from 'lucide-react';
import { KSPDatabase } from '../data/mockData';
import { ActivityLog } from '../types';

export const ActivityLogs: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>(KSPDatabase.getLogs());
  const [searchTerm, setSearchTerm] = useState('');

  const handleClearLogs = () => {
    if (confirm('Apakah Anda yakin ingin mengosongkan seluruh histori log aktivitas audit?')) {
      KSPDatabase.saveLogs([]);
      setLogs([]);
    }
  };

  const filteredLogs = logs.filter(l =>
    l.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.details.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
      
      {/* Title & Clear Action */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-gray-800 tracking-tight flex items-center gap-1.5">
            <History className="w-5 h-5 text-emerald-600" />
            Audit System Logs (Log Aktivitas)
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">Jejak audit forensik digital melacak seluruh perubahan data master, transaksi, dan login pengguna.</p>
        </div>

        <button 
          onClick={handleClearLogs}
          className="bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs px-3.5 py-2.5 rounded-xl border border-red-100 transition-all flex items-center gap-1 cursor-pointer self-start"
        >
          <Trash2 className="w-4 h-4" />
          Kosongkan Audit Log
        </button>
      </div>

      {/* Filter Row */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
          <Search className="w-4 h-4" />
        </span>
        <input 
          type="text" 
          placeholder="Cari berdasarkan User, Aksi, atau Detail Perubahan..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full text-xs pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
        />
      </div>

      {/* Logs List Container */}
      <div className="border border-gray-100 rounded-xl overflow-hidden">
        <div className="max-h-[400px] overflow-y-auto divide-y divide-gray-50">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-xs">
              Belum ada log aktivitas terekam.
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div key={log.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-gray-50/30 transition-all">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-gray-800 capitalize">{log.user}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase font-mono ${
                      log.role === 'admin' 
                        ? 'bg-red-50 text-red-700' 
                        : log.role === 'bendahara' 
                        ? 'bg-blue-50 text-blue-700' 
                        : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {log.role}
                    </span>
                    <span className="text-gray-300 font-mono">|</span>
                    <span className="text-emerald-700 font-bold">{log.action}</span>
                  </div>
                  <p className="text-xs text-gray-500 font-medium">{log.details}</p>
                </div>

                <div className="text-right text-[10px] text-gray-400 font-mono font-semibold shrink-0">
                  {log.tanggal}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
