import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { trackRequest } from '../api/requests';

const STATUS_LABELS = {
  submitted: { label: 'Diajukan', color: 'bg-yellow-100 text-yellow-800' },
  verified: { label: 'Diverifikasi', color: 'bg-blue-100 text-blue-800' },
  approved: { label: 'Disetujui', color: 'bg-green-100 text-green-800' },
  rejected: { label: 'Ditolak', color: 'bg-red-100 text-red-800' },
  completed: { label: 'Selesai', color: 'bg-green-100 text-green-800' },
};

export default function TrackRequestPage() {
  const [searchParams] = useSearchParams();
  const [number, setNumber] = useState(searchParams.get('number') || '');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Auto-search jika ada query param ?number=...
  useEffect(() => {
    const numberFromUrl = searchParams.get('number');
    if (!numberFromUrl) return;
    
    const fetchData = async () => {
      setLoading(true);
      setError('');
      setData(null);
      
      try {
        const result = await trackRequest(numberFromUrl);
        setData(result.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Pengajuan tidak ditemukan');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [searchParams]);
  
  const handleSearch = async () => {
    if (!number) return;
    setLoading(true);
    setError('');
    setData(null);
    
    try {
      const result = await trackRequest(number);
      setData(result.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Pengajuan tidak ditemukan');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Lacak Status Pengajuan</h1>
      
      <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
        <label className="block text-sm font-medium mb-2">Nomor Permohonan</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="REQ-2026-0001"
            className="flex-1 border border-gray-300 rounded px-3 py-2"
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Mencari...' : 'Lacak'}
          </button>
        </div>
      </div>
      
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      
      {data && (
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm text-gray-600">Nomor Permohonan</p>
              <p className="text-xl font-bold">{data.request_number}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_LABELS[data.status]?.color}`}>
              {STATUS_LABELS[data.status]?.label}
            </span>
          </div>
          
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-gray-600">Jenis Surat</p>
              <p className="font-medium">{data.letter_type}</p>
            </div>
            <div>
              <p className="text-gray-600">Pemohon</p>
              <p className="font-medium">{data.applicant_name}</p>
            </div>
            <div>
              <p className="text-gray-600">Keperluan</p>
              <p>{data.purpose}</p>
            </div>
            <div>
              <p className="text-gray-600">Tanggal Pengajuan</p>
              <p>{new Date(data.submitted_at).toLocaleString('id-ID')}</p>
            </div>
            {data.verified_at && (
              <div>
                <p className="text-gray-600">Diverifikasi pada</p>
                <p>{new Date(data.verified_at).toLocaleString('id-ID')}</p>
              </div>
            )}
            {data.letter_number && (
              <div>
                <p className="text-gray-600">Nomor Surat</p>
                <p className="font-medium">{data.letter_number}</p>
              </div>
            )}
          </div>
          
          {data.download_url && data.status === 'completed' && (
            <a
              href={data.download_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-block bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
            >
              Unduh Surat (PDF)
            </a>
          )}
        </div>
      )}
    </div>
  );
}