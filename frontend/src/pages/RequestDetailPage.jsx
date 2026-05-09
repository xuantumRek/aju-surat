import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getRequestDetail, verifyRequest, rejectRequest, approveRequest } from '../api/admin';

const STATUS_LABELS = {
  submitted: { label: 'Diajukan', color: 'bg-yellow-100 text-yellow-800' },
  verified: { label: 'Diverifikasi', color: 'bg-blue-100 text-blue-800' },
  rejected: { label: 'Ditolak', color: 'bg-red-100 text-red-800' },
  completed: { label: 'Selesai', color: 'bg-emerald-100 text-emerald-800' },
};

const ACTION_LABELS = {
  verify: 'Verifikasi',
  approve: 'Setujui & Tandatangani',
  reject: 'Tolak',
};

export default function RequestDetailPage() {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectNotes, setRejectNotes] = useState('');
  
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  // Load request saat mount atau id berubah
  useEffect(() => {
    let isMounted = true;
    
    const fetchRequest = async () => {
      try {
        const result = await getRequestDetail(id);
        if (isMounted) {
          setRequest(result.data);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.error || 'Gagal memuat data');
          setLoading(false);
        }
      }
    };
    
    fetchRequest();
    
    return () => { isMounted = false; };
  }, [id]);
  
  // Function untuk reload setelah action
  const reloadData = async () => {
    try {
      const result = await getRequestDetail(id);
      setRequest(result.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Gagal memuat data');
    }
  };
  
  const handleVerify = async () => {
    if (!window.confirm('Verifikasi pengajuan ini?')) return;
    setActionLoading(true);
    try {
      await verifyRequest(id);
      await reloadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Gagal verifikasi');
    } finally {
      setActionLoading(false);
    }
  };
  
  const handleApprove = async () => {
    if (!window.confirm('Setujui pengajuan ini? Surat akan otomatis di-generate.')) return;
    setActionLoading(true);
    try {
      const result = await approveRequest(id);
      alert(`Surat berhasil dibuat dengan nomor: ${result.data.letter_number}`);
      await reloadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Gagal menyetujui');
    } finally {
      setActionLoading(false);
    }
  };
  
  const handleReject = async () => {
    if (!rejectNotes.trim()) {
      alert('Alasan penolakan wajib diisi');
      return;
    }
    setActionLoading(true);
    try {
      await rejectRequest(id, rejectNotes);
      setShowRejectForm(false);
      setRejectNotes('');
      await reloadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Gagal menolak');
    } finally {
      setActionLoading(false);
    }
  };
  
  if (loading) return <div className="text-center py-8">Loading...</div>;
  if (error) return <div className="bg-red-50 text-red-700 px-4 py-3 rounded">{error}</div>;
  if (!request) return null;
  
  const canVerify = user.role === 'staff' && request.status === 'submitted';
  const canApprove = user.role === 'approver' && request.status === 'verified';
  const canReject = ['submitted', 'verified'].includes(request.status);
  
  return (
    <div>
      <Link to="/admin" className="text-blue-600 hover:underline mb-4 inline-block">
        ← Kembali ke Dashboard
      </Link>
      
      <div className="grid md:grid-cols-3 gap-6">
        {/* Main info */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-sm text-gray-600">Nomor Permohonan</p>
                <p className="text-xl font-bold">{request.request_number}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_LABELS[request.status]?.color}`}>
                {STATUS_LABELS[request.status]?.label}
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm border-t pt-4">
              <Field label="Jenis Surat" value={request.letterType?.name} />
              <Field label="Tanggal Pengajuan" value={new Date(request.submitted_at).toLocaleString('id-ID')} />
              <Field label="Nama Pemohon" value={request.applicant_name} />
              <Field label="NIK" value={request.applicant_nik} />
              <Field label="No. HP" value={request.applicant_phone} />
              <Field label="Email" value={request.applicant_email || '-'} />
              <div className="col-span-2">
                <Field label="Alamat" value={request.applicant_address} />
              </div>
              <div className="col-span-2">
                <Field label="Keperluan" value={request.purpose} />
              </div>
            </div>
          </div>
          
          {/* Documents */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="font-semibold mb-4">Dokumen Persyaratan</h3>
            <div className="space-y-2">
              {request.documents.map((doc) => (
                <div key={doc.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-medium text-sm">{doc.requirement?.document_name || 'Dokumen'}</p>
                    <p className="text-xs text-gray-500">{doc.original_filename}</p>
                  </div>
                  <a
                    href={doc.download_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-sm"
                  >
                    Lihat →
                  </a>
                </div>
              ))}
            </div>
          </div>
          
          {/* Generated letter */}
          {request.generatedLetter && (
            <div className="bg-green-50 border border-green-200 p-6 rounded-lg">
              <h3 className="font-semibold mb-2 text-green-800">Surat Sudah Dibuat</h3>
              <p className="text-sm text-green-700 mb-3">
                Nomor Surat: <span className="font-mono font-bold">{request.generatedLetter.letter_number}</span>
              </p>
              <a
                href={request.generatedLetter.cdn_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm"
              >
                📥 Unduh PDF
              </a>
            </div>
          )}
        </div>
        
        {/* Sidebar: Actions & History */}
        <div className="space-y-6">
          {/* Action panel */}
          {(canVerify || canApprove || canReject) && (
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h3 className="font-semibold mb-3 text-sm">Tindakan</h3>
              <div className="space-y-2">
                {canVerify && (
                  <button
                    onClick={handleVerify}
                    disabled={actionLoading}
                    className="w-full bg-blue-600 text-white py-2 rounded text-sm hover:bg-blue-700 disabled:bg-gray-400"
                  >
                    ✓ Verifikasi
                  </button>
                )}
                {canApprove && (
                  <button
                    onClick={handleApprove}
                    disabled={actionLoading}
                    className="w-full bg-green-600 text-white py-2 rounded text-sm hover:bg-green-700 disabled:bg-gray-400"
                  >
                    ✓ Setujui & Tandatangani
                  </button>
                )}
                {canReject && (
                  <button
                    onClick={() => setShowRejectForm(true)}
                    disabled={actionLoading}
                    className="w-full bg-red-600 text-white py-2 rounded text-sm hover:bg-red-700 disabled:bg-gray-400"
                  >
                    ✗ Tolak
                  </button>
                )}
              </div>
              
              {showRejectForm && (
                <div className="mt-4 pt-4 border-t">
                  <label className="block text-sm font-medium mb-1">Alasan Penolakan</label>
                  <textarea
                    value={rejectNotes}
                    onChange={(e) => setRejectNotes(e.target.value)}
                    className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
                    rows={3}
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={handleReject}
                      disabled={actionLoading}
                      className="flex-1 bg-red-600 text-white py-1.5 rounded text-sm hover:bg-red-700 disabled:bg-gray-400"
                    >
                      Konfirmasi Tolak
                    </button>
                    <button
                      onClick={() => setShowRejectForm(false)}
                      className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {/* History */}
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="font-semibold mb-3 text-sm">Riwayat</h3>
            {request.history && request.history.length > 0 ? (
              <div className="space-y-3">
                {request.history.map((h) => (
                  <div key={h.id} className="text-xs border-l-2 border-blue-300 pl-3">
                    <p className="font-medium">{ACTION_LABELS[h.action] || h.action}</p>
                    <p className="text-gray-600">oleh {h.actor?.full_name}</p>
                    <p className="text-gray-500">{new Date(h.acted_at).toLocaleString('id-ID')}</p>
                    {h.notes && <p className="mt-1 italic text-gray-700">&ldquo;{h.notes}&rdquo;</p>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500">Belum ada riwayat</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <p className="text-gray-600 text-xs">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}