import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getStats, listRequests } from '../api/admin';

const STATUS_LABELS = {
  submitted: { label: 'Diajukan', color: 'bg-yellow-100 text-yellow-800' },
  verified: { label: 'Diverifikasi', color: 'bg-blue-100 text-blue-800' },
  approved: { label: 'Disetujui', color: 'bg-green-100 text-green-800' },
  rejected: { label: 'Ditolak', color: 'bg-red-100 text-red-800' },
  completed: { label: 'Selesai', color: 'bg-emerald-100 text-emerald-800' },
};

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError('');
      
      try {
        const [statsRes, requestsRes] = await Promise.all([
          getStats(),
          listRequests(filter, 1),
        ]);
        setStats(statsRes.data);
        setRequests(requestsRes.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Gagal memuat data');
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [filter]);
  
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard Admin</h1>
      
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <StatCard label="Total" value={stats.total} color="text-gray-700" />
          <StatCard label="Diajukan" value={stats.submitted} color="text-yellow-600" />
          <StatCard label="Diverifikasi" value={stats.verified} color="text-blue-600" />
          <StatCard label="Selesai" value={stats.completed} color="text-green-600" />
          <StatCard label="Ditolak" value={stats.rejected} color="text-red-600" />
        </div>
      )}
      
      {/* Filter & List */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="font-semibold">Daftar Pengajuan</h2>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border border-gray-300 rounded px-3 py-1.5 text-sm"
          >
            <option value="">Semua Status</option>
            <option value="submitted">Diajukan</option>
            <option value="verified">Diverifikasi</option>
            <option value="rejected">Ditolak</option>
            <option value="completed">Selesai</option>
          </select>
        </div>
        
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : requests.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Tidak ada pengajuan</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">No. Permohonan</th>
                  <th className="px-4 py-3 text-left font-medium">Pemohon</th>
                  <th className="px-4 py-3 text-left font-medium">Jenis Surat</th>
                  <th className="px-4 py-3 text-left font-medium">Tanggal</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs">{req.request_number}</td>
                    <td className="px-4 py-3">{req.applicant_name}</td>
                    <td className="px-4 py-3">{req.letterType?.code}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">
                      {new Date(req.submitted_at).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${STATUS_LABELS[req.status]?.color}`}>
                        {STATUS_LABELS[req.status]?.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/requests/${req.id}`}
                        className="text-blue-600 hover:underline text-sm"
                      >
                        Detail →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm">
      <p className="text-sm text-gray-600 mb-1">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>{value || 0}</p>
    </div>
  );
}