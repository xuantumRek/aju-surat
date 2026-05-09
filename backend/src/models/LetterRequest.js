const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const LetterRequest = sequelize.define('LetterRequest', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  request_number: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
  },
  letter_type_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'letter_types', key: 'id' },
  },
  applicant_nik: {
    type: DataTypes.STRING(16),
    allowNull: false,
    validate: { len: [16, 16] },
  },
  applicant_name: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  applicant_address: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  applicant_phone: {
    type: DataTypes.STRING(20),
    allowNull: false,
  },
  applicant_email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    validate: { isEmail: true },
  },
  purpose: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('submitted', 'verified', 'approved', 'rejected', 'completed'),
    allowNull: false,
    defaultValue: 'submitted',
  },
  verified_by: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'users', key: 'id' },
  },
  verified_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  submitted_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'letter_requests',
  timestamps: true,
  createdAt: false,
  updatedAt: 'updated_at',
});

module.exports = LetterRequest;