import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-900 text-white rounded-lg p-12 mb-8">
        <h1 className="text-4xl font-bold mb-4">Selamat Datang di AjuSurat</h1>
        <p className="text-xl text-blue-100 mb-2">
          Sistem Pengajuan Surat Online Kelurahan Jatisari
        </p>
        <p className="text-blue-100">
          Ajukan surat keterangan secara online tanpa perlu datang ke kantor kelurahan.
        </p>
      </div>
      
      {/* Features */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="text-3xl mb-3">📝</div>
          <h3 className="text-lg font-semibold mb-2">Pengajuan Surat</h3>
          <p className="text-gray-600 text-sm mb-4">
            Ajukan surat keterangan domisili, SKTM, dan pengantar KTP secara online.
          </p>
          <Link
            to="/submit"
            className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Ajukan Sekarang →
          </Link>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="text-3xl mb-3">🔍</div>
          <h3 className="text-lg font-semibold mb-2">Lacak Status</h3>
          <p className="text-gray-600 text-sm mb-4">
            Pantau status pengajuan surat Anda dengan nomor permohonan.
          </p>
          <Link
            to="/track"
            className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Lacak Status →
          </Link>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="text-3xl mb-3">📥</div>
          <h3 className="text-lg font-semibold mb-2">Unduh Surat</h3>
          <p className="text-gray-600 text-sm mb-4">
            Surat yang sudah disetujui dapat langsung diunduh dalam format PDF.
          </p>
          <Link
            to="/track"
            className="inline-block text-blue-600 px-4 py-2 hover:underline"
          >
            Cek Status Anda →
          </Link>
        </div>
      </div>
    </div>
  );
}