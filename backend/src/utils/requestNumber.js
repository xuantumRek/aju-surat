const { LetterRequest } = require('../models');

const generateRequestNumber = async () => {
  const year = new Date().getFullYear();
  const prefix = `REQ-${year}-`;
  
  const count = await LetterRequest.count({
    where: {
      request_number: { [require('sequelize').Op.like]: `${prefix}%` },
    },
  });
  
  const sequence = String(count + 1).padStart(4, '0');
  return `${prefix}${sequence}`;
};

module.exports = { generateRequestNumber };