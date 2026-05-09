const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const RequiredDocument = sequelize.define('RequiredDocument', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  letter_type_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'letter_types',
      key: 'id',
    },
  },
  document_name: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  is_mandatory: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
}, {
  tableName: 'required_documents',
  timestamps: false,
});

module.exports = RequiredDocument;