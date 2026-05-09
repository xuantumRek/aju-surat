import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { listLetterTypes } from '../api/letterTypes';
import { submitRequest } from '../api/requests';

export default function SubmitRequestPage() {
  const navigate = useNavigate();
  const [letterTypes, setLetterTypes] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [files, setFiles] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  
  const [formData, setFormData] = useState({
    letter_type_id: '',
    applicant_nik: '',
    applicant_name: '',
    applicant_address: '',
    applicant_phone: '',
    applicant_email: '',
    purpose: '',
  });
  
  useEffect(() => {
    listLetterTypes().then((res) => setLetterTypes(res.data)).catch(console.error);
  }, []);
  
  const handleTypeChange = (e) => {
    const typeId = e.target.value;
    setFormData({ ...formData, letter_type_id: typeId });
    const type = letterTypes.find((t) => t.id === typeId);
    setSelectedType(type);
    setFiles({});
  };
  
  const handleFileChange = (docId, file) => {
    setFiles({ ...files, [docId]: file });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) data.append(key, value);
      });
      
      // Upload files in order of required documents
      selectedType.requiredDocuments.forEach((doc) => {
        if (files[doc.id]) {
          data.append('documents', files[doc.id]);
        }
      });
      
      const result = await submitRequest(data);
      setSuccess(result.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Gagal mengirim pengajuan');
    } finally {
      setLoading(false);
    }
  };
  
  if (success) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-sm">
        <div className="text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-green-700 mb-4">Pengajuan Berhasil!</h2>
          <p className="text-gray-600 mb-6">
            Simpan nomor permohonan ini untuk melacak status pengajuan Anda:
          </p>
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 mb-6">
            <p className="text-sm text-gray-600 mb-1">Nomor Permohonan:</p>
            <p className="text-3xl font-bold text-blue-700">{success.request_number}</p>
          </div>
          <button
            onClick={() => navigate(`/track?number=${success.request_number}`)}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Lacak Status Sekarang
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Ajukan Surat</h1>
      
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-sm space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Jenis Surat *</label>
          <select
            required
            value={formData.letter_type_id}
            onChange={handleTypeChange}
            className="w-full border border-gray-300 rounded px-3 py-2"
          >
            <option value="">-- Pilih Jenis Surat --</option>
            {letterTypes.map((type) => (
              <option key={type.id} value={type.id}>{type.name}</option>
            ))}
          </select>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">NIK *</label>
            <input
              type="text"
              required
              maxLength={16}
              minLength={16}
              value={formData.applicant_nik}
              onChange={(e) => setFormData({ ...formData, applicant_nik: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="16 digit"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nama Lengkap *</label>
            <input
              type="text"
              required
              value={formData.applicant_name}
              onChange={(e) => setFormData({ ...formData, applicant_name: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Alamat *</label>
          <textarea
            required
            value={formData.applicant_address}
            onChange={(e) => setFormData({ ...formData, applicant_address: e.target.value })}
            className="w-full border border-gray-300 rounded px-3 py-2"
            rows={2}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">No. HP *</label>
            <input
              type="tel"
              required
              value={formData.applicant_phone}
              onChange={(e) => setFormData({ ...formData, applicant_phone: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email (opsional)</label>
            <input
              type="email"
              value={formData.applicant_email}
              onChange={(e) => setFormData({ ...formData, applicant_email: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Keperluan / Tujuan *</label>
          <textarea
            required
            value={formData.purpose}
            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
            className="w-full border border-gray-300 rounded px-3 py-2"
            rows={3}
            placeholder="Jelaskan keperluan/tujuan pengajuan surat..."
          />
        </div>
        
        {/* Required documents */}
        {selectedType && selectedType.requiredDocuments && (
          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3">Dokumen Persyaratan</h3>
            <div className="space-y-3">
              {selectedType.requiredDocuments.map((doc) => (
                <div key={doc.id}>
                  <label className="block text-sm font-medium mb-1">
                    {doc.document_name} {doc.is_mandatory && <span className="text-red-500">*</span>}
                  </label>
                  {doc.description && (
                    <p className="text-xs text-gray-500 mb-1">{doc.description}</p>
                  )}
                  <input
                    type="file"
                    required={doc.is_mandatory}
                    accept="image/jpeg,image/png,application/pdf"
                    onChange={(e) => handleFileChange(doc.id, e.target.files[0])}
                    className="w-full text-sm"
                  />
                </div>
              ))}
              <p className="text-xs text-gray-500">
                Format: JPG, PNG, atau PDF. Maksimal 5MB per file.
              </p>
            </div>
          </div>
        )}
        
        <button
          type="submit"
          disabled={loading || !selectedType}
          className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'Mengirim...' : 'Kirim Pengajuan'}
        </button>
      </form>
    </div>
  );
}