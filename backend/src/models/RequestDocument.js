const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const RequestDocument = sequelize.define('RequestDocument', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  letter_request_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'letter_requests', key: 'id' },
    onDelete: 'CASCADE',
  },
  required_document_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'required_documents', key: 'id' },
  },
  s3_key: {
    type: DataTypes.STRING(500),
    allowNull: false,
  },
  original_filename: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  mime_type: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  file_size_bytes: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName: 'request_documents',
  timestamps: true,
  createdAt: 'uploaded_at',
  updatedAt: false,
});

module.exports = RequestDocument;