const PDFDocument = require('pdfkit');
const { uploadFile, generateS3Key, getPublicUrl } = require('./s3Service');

const generateLetterPDF = async (data) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 60 });
      const buffers = [];
      
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);
      
      // ===== KOP SURAT =====
      doc.fontSize(14).font('Helvetica-Bold')
        .text('PEMERINTAH KOTA BANDUNG', { align: 'center' });
      doc.fontSize(13)
        .text('KECAMATAN COBLONG', { align: 'center' });
      doc.fontSize(13)
        .text('KELURAHAN DAGO', { align: 'center' });
      doc.fontSize(10).font('Helvetica')
        .text('Jl. Ir. H. Juanda No. 123, Bandung 40132', { align: 'center' });
      doc.fontSize(10)
        .text('Telp: (022) 1234567 | Email: kel.dago@bandung.go.id', { align: 'center' });
      
      // Garis pemisah
      doc.moveTo(60, doc.y + 5).lineTo(535, doc.y + 5).lineWidth(2).stroke();
      doc.moveDown(1.5);
      
      // ===== JUDUL SURAT =====
      doc.fontSize(13).font('Helvetica-Bold')
        .text(data.letter_type_name.toUpperCase(), { align: 'center', underline: true });
      doc.fontSize(11).font('Helvetica')
        .text(`Nomor: ${data.letter_number}`, { align: 'center' });
      doc.moveDown(2);
      
      // ===== ISI SURAT =====
      doc.fontSize(11).font('Helvetica')
        .text('Yang bertanda tangan di bawah ini, Lurah Dago, Kecamatan Coblong, Kota Bandung, dengan ini menerangkan bahwa:', { align: 'justify' });
      doc.moveDown(1);
      
      // Data pemohon
      const startX = 100;
      const labelWidth = 130;
      
      const writeRow = (label, value) => {
        const y = doc.y;
        doc.text(label, startX, y, { width: labelWidth });
        doc.text(': ', startX + labelWidth, y);
        doc.text(value, startX + labelWidth + 15, y);
        doc.moveDown(0.5);
      };
      
      writeRow('Nama', data.applicant_name);
      writeRow('NIK', data.applicant_nik);
      writeRow('Alamat', data.applicant_address);
      writeRow('No. Telp', data.applicant_phone);
      doc.moveDown(1);
      
      // Keperluan
      doc.text('Adalah benar warga Kelurahan Dago yang mengajukan permohonan dengan keperluan:', { align: 'justify' });
      doc.moveDown(0.5);
      doc.font('Helvetica-Oblique').text(data.purpose, { align: 'justify', indent: 30 });
      doc.font('Helvetica');
      doc.moveDown(1);
      
      doc.text('Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.', { align: 'justify' });
      doc.moveDown(3);
      
      // ===== TANDA TANGAN =====
      const signatureX = 350;
      const today = new Date();
      const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
      const dateStr = `Bandung, ${today.getDate()} ${months[today.getMonth()]} ${today.getFullYear()}`;
      
      doc.text(dateStr, signatureX, doc.y);
      doc.text('Lurah Dago,', signatureX);
      doc.moveDown(4);
      doc.font('Helvetica-Bold').text(data.signer_name, signatureX, doc.y, { underline: true });
      doc.font('Helvetica').fontSize(10).text(`NIP. -`, signatureX);
      
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

const generateLetterNumber = async (letterTypeCode, sequence) => {
  const today = new Date();
  const romanMonth = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][today.getMonth()];
  const year = today.getFullYear();
  const sequenceStr = String(sequence).padStart(3, '0');
  return `${sequenceStr}/${letterTypeCode}/${romanMonth}/${year}`;
};

const uploadGeneratedPDF = async (requestId, letterNumber, pdfBuffer) => {
  const sanitizedNumber = letterNumber.replace(/\//g, '_');
  const s3Key = generateS3Key('letters', requestId, `${sanitizedNumber}.pdf`);
  
  await uploadFile(s3Key, pdfBuffer, 'application/pdf');
  
  return {
    s3_key: s3Key,
    url: getPublicUrl(s3Key),
  };
};

module.exports = {
  generateLetterPDF,
  generateLetterNumber,
  uploadGeneratedPDF,
};