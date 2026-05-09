const express = require('express');
const router = express.Router();

const { listLetterTypes, getLetterType } = require('../controllers/letterTypeController');
const { submitRequest, trackRequest } = require('../controllers/requestController');
const upload = require('../middleware/upload');

// Letter types
router.get('/letter-types', listLetterTypes);
router.get('/letter-types/:id', getLetterType);

// Submit pengajuan (with file upload)
router.post('/requests', upload.array('documents', 10), submitRequest);

// Track status
router.get('/requests/:request_number/track', trackRequest);

module.exports = router;