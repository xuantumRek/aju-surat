const { 
  LetterRequest, 
  LetterType, 
  RequiredDocument, 
  RequestDocument,
  GeneratedLetter,
  sequelize 
} = require('../models');
const { generateRequestNumber } = require('../utils/requestNumber');
const { uploadFile, generateS3Key, getPublicUrl } = require('../services/s3Service');

const submitRequest = async (req, res, next) => {
  const t = await sequelize.transaction();
  
  try {
    const {
      letter_type_id,
      applicant_nik,
      applicant_name,
      applicant_address,
      applicant_phone,
      applicant_email,
      purpose,
    } = req.body;
    
    // Validasi
    if (!letter_type_id || !applicant_nik || !applicant_name || !applicant_address || !applicant_phone || !purpose) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    if (applicant_nik.length !== 16) {
      return res.status(400).json({ error: 'NIK must be 16 digits' });
    }
    
    // Cek letter type exist & active
    const letterType = await LetterType.findOne({
      where: { id: letter_type_id, is_active: true },
      include: [{ model: RequiredDocument, as: 'requiredDocuments' }],
    });
    
    if (!letterType) {
      return res.status(404).json({ error: 'Letter type not found or inactive' });
    }
    
    // Cek dokumen mandatory ada di upload
    const mandatoryDocs = letterType.requiredDocuments.filter(d => d.is_mandatory);
    const uploadedFiles = req.files || [];
    
    if (uploadedFiles.length < mandatoryDocs.length) {
      return res.status(400).json({ 
        error: `Missing required documents. Required: ${mandatoryDocs.length}, uploaded: ${uploadedFiles.length}`,
      });
    }
    
    // Generate request number
    const requestNumber = await generateRequestNumber();
    
    // Buat letter_request
    const letterRequest = await LetterRequest.create({
      request_number: requestNumber,
      letter_type_id,
      applicant_nik,
      applicant_name,
      applicant_address,
      applicant_phone,
      applicant_email: applicant_email || null,
      purpose,
      status: 'submitted',
    }, { transaction: t });
    
    // Upload files ke S3 + insert request_documents
    const uploadedDocs = [];
    
    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i];
      const requiredDoc = letterType.requiredDocuments[i];
      
      if (!requiredDoc) continue;
      
      const s3Key = generateS3Key('requests', letterRequest.id, file.originalname);
      
      await uploadFile(s3Key, file.buffer, file.mimetype);
      
      const doc = await RequestDocument.create({
        letter_request_id: letterRequest.id,
        required_document_id: requiredDoc.id,
        s3_key: s3Key,
        original_filename: file.originalname,
        mime_type: file.mimetype,
        file_size_bytes: file.size,
      }, { transaction: t });
      
      uploadedDocs.push(doc);
    }
    
    await t.commit();
    
    res.status(201).json({
      message: 'Request submitted successfully',
      data: {
        request_number: letterRequest.request_number,
        id: letterRequest.id,
        status: letterRequest.status,
        documents_uploaded: uploadedDocs.length,
      },
    });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

const trackRequest = async (req, res, next) => {
  try {
    const { request_number } = req.params;
    
    const request = await LetterRequest.findOne({
      where: { request_number },
      include: [
        { model: LetterType, as: 'letterType', attributes: ['code', 'name'] },
        { model: GeneratedLetter, as: 'generatedLetter', attributes: ['letter_number', 's3_key', 'cdn_url', 'generated_at'] },
      ],
      attributes: { exclude: ['updated_at'] },
    });
    
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }
    
    let downloadUrl = null;
    if (request.generatedLetter && request.status === 'completed') {
      downloadUrl = request.generatedLetter.cdn_url || getPublicUrl(request.generatedLetter.s3_key);
    }
    
    res.json({
      data: {
        request_number: request.request_number,
        letter_type: request.letterType.name,
        applicant_name: request.applicant_name,
        purpose: request.purpose,
        status: request.status,
        submitted_at: request.submitted_at,
        verified_at: request.verified_at,
        letter_number: request.generatedLetter?.letter_number || null,
        download_url: downloadUrl,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { submitRequest, trackRequest };