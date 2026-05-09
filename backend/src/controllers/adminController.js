const { 
  LetterRequest, 
  LetterType, 
  RequestDocument,
  RequiredDocument,
  ApprovalHistory,
  GeneratedLetter,
  User,
  sequelize 
} = require('../models');
const { generateLetterPDF, generateLetterNumber, uploadGeneratedPDF } = require('../services/pdfService');
const { getPresignedUrl } = require('../services/s3Service');

// List requests (filter by status, optional)
const listRequests = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    
    const where = {};
    if (status) where.status = status;
    
    const { count, rows } = await LetterRequest.findAndCountAll({
      where,
      include: [
        { model: LetterType, as: 'letterType', attributes: ['code', 'name'] },
        { model: User, as: 'verifier', attributes: ['id', 'full_name'], required: false },
      ],
      order: [['submitted_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
    
    res.json({
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// Request details including documents & history
const getRequestDetail = async (req, res, next) => {
  try {
    const request = await LetterRequest.findByPk(req.params.id, {
      include: [
        { model: LetterType, as: 'letterType' },
        { 
          model: RequestDocument, 
          as: 'documents',
          include: [{ model: RequiredDocument, as: 'requirement' }],
        },
        { 
          model: ApprovalHistory, 
          as: 'history',
          include: [{ model: User, as: 'actor', attributes: ['id', 'full_name', 'role'] }],
          order: [['acted_at', 'ASC']],
        },
        { model: User, as: 'verifier', attributes: ['id', 'full_name'], required: false },
        { model: GeneratedLetter, as: 'generatedLetter', required: false },
      ],
    });
    
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }
    
    // Generate presigned URLs for documents
    const docsWithUrl = await Promise.all(
      request.documents.map(async (doc) => {
        const presignedUrl = await getPresignedUrl(doc.s3_key, 3600);
        return {
          ...doc.toJSON(),
          download_url: presignedUrl,
        };
      })
    );
    
    res.json({
      data: {
        ...request.toJSON(),
        documents: docsWithUrl,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Verify request (by staff)
const verifyRequest = async (req, res, next) => {
  const t = await sequelize.transaction();
  
  try {
    const { notes } = req.body;
    const request = await LetterRequest.findByPk(req.params.id, { transaction: t });
    
    if (!request) {
      await t.rollback();
      return res.status(404).json({ error: 'Request not found' });
    }
    
    if (request.status !== 'submitted') {
      await t.rollback();
      return res.status(400).json({ 
        error: `Cannot verify request with status '${request.status}'. Must be 'submitted'.` 
      });
    }
    
    const fromStatus = request.status;
    request.status = 'verified';
    request.verified_by = req.user.id;
    request.verified_at = new Date();
    await request.save({ transaction: t });
    
    await ApprovalHistory.create({
      letter_request_id: request.id,
      actor_user_id: req.user.id,
      action: 'verify',
      from_status: fromStatus,
      to_status: 'verified',
      notes: notes || null,
    }, { transaction: t });
    
    await t.commit();
    
    res.json({
      message: 'Request verified successfully',
      data: { id: request.id, status: request.status },
    });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

// Reject request (by staff or approver)
const rejectRequest = async (req, res, next) => {
  const t = await sequelize.transaction();
  
  try {
    const { notes } = req.body;
    
    if (!notes || notes.trim().length === 0) {
      await t.rollback();
      return res.status(400).json({ error: 'Notes (alasan penolakan) is required' });
    }
    
    const request = await LetterRequest.findByPk(req.params.id, { transaction: t });
    
    if (!request) {
      await t.rollback();
      return res.status(404).json({ error: 'Request not found' });
    }
    
    if (!['submitted', 'verified'].includes(request.status)) {
      await t.rollback();
      return res.status(400).json({ 
        error: `Cannot reject request with status '${request.status}'.` 
      });
    }
    
    const fromStatus = request.status;
    request.status = 'rejected';
    await request.save({ transaction: t });
    
    await ApprovalHistory.create({
      letter_request_id: request.id,
      actor_user_id: req.user.id,
      action: 'reject',
      from_status: fromStatus,
      to_status: 'rejected',
      notes: notes,
    }, { transaction: t });
    
    await t.commit();
    
    res.json({
      message: 'Request rejected',
      data: { id: request.id, status: request.status },
    });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

// Approve & generate PDF (by approver)
const approveRequest = async (req, res, next) => {
  const t = await sequelize.transaction();
  
  try {
    const request = await LetterRequest.findByPk(req.params.id, {
      include: [{ model: LetterType, as: 'letterType' }],
      transaction: t,
    });
    
    if (!request) {
      await t.rollback();
      return res.status(404).json({ error: 'Request not found' });
    }
    
    if (request.status !== 'verified') {
      await t.rollback();
      return res.status(400).json({ 
        error: `Cannot approve request with status '${request.status}'. Must be 'verified'.` 
      });
    }
    
    // Generate letter number
    const sequence = await GeneratedLetter.count({ transaction: t }) + 1;
    const letterNumber = await generateLetterNumber(request.letterType.code, sequence);
    
    // Generate PDF
    const pdfBuffer = await generateLetterPDF({
      letter_number: letterNumber,
      letter_type_name: request.letterType.name,
      applicant_name: request.applicant_name,
      applicant_nik: request.applicant_nik,
      applicant_address: request.applicant_address,
      applicant_phone: request.applicant_phone,
      purpose: request.purpose,
      signer_name: req.user.full_name,
    });
    
    // Upload PDF to S3
    const { s3_key, url } = await uploadGeneratedPDF(request.id, letterNumber, pdfBuffer);
    
    // Update status request
    const fromStatus = request.status;
    request.status = 'completed';
    await request.save({ transaction: t });
    
    // Save generated_letters
    await GeneratedLetter.create({
      letter_request_id: request.id,
      letter_number: letterNumber,
      s3_key,
      cdn_url: url,
      signed_by: req.user.id,
    }, { transaction: t });
    
    // Save history (action = approve, then transition to completed)
    await ApprovalHistory.create({
      letter_request_id: request.id,
      actor_user_id: req.user.id,
      action: 'approve',
      from_status: fromStatus,
      to_status: 'completed',
      notes: `Letter generated: ${letterNumber}`,
    }, { transaction: t });
    
    await t.commit();
    
    res.json({
      message: 'Request approved & letter generated',
      data: {
        id: request.id,
        status: request.status,
        letter_number: letterNumber,
        download_url: url,
      },
    });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

// Stats for dashboard
const getStats = async (req, res, next) => {
  try {
    const stats = await LetterRequest.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['status'],
    });
    
    const result = {
      submitted: 0,
      verified: 0,
      approved: 0,
      rejected: 0,
      completed: 0,
      total: 0,
    };
    
    stats.forEach((stat) => {
      const count = parseInt(stat.get('count'));
      result[stat.status] = count;
      result.total += count;
    });
    
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listRequests,
  getRequestDetail,
  verifyRequest,
  rejectRequest,
  approveRequest,
  getStats,
};