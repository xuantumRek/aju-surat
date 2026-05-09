const { LetterType, RequiredDocument } = require('../models');

const listLetterTypes = async (req, res, next) => {
  try {
    const types = await LetterType.findAll({
      where: { is_active: true },
      include: [{
        model: RequiredDocument,
        as: 'requiredDocuments',
        attributes: ['id', 'document_name', 'description', 'is_mandatory'],
      }],
      order: [['code', 'ASC']],
    });
    
    res.json({ data: types });
  } catch (error) {
    next(error);
  }
};

const getLetterType = async (req, res, next) => {
  try {
    const type = await LetterType.findByPk(req.params.id, {
      include: [{
        model: RequiredDocument,
        as: 'requiredDocuments',
      }],
    });
    
    if (!type) {
      return res.status(404).json({ error: 'Letter type not found' });
    }
    
    res.json({ data: type });
  } catch (error) {
    next(error);
  }
};

module.exports = { listLetterTypes, getLetterType };