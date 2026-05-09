const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const GeneratedLetter = sequelize.define('GeneratedLetter', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  letter_request_id: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
    references: { model: 'letter_requests', key: 'id' },
  },
  letter_number: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
  },
  s3_key: {
    type: DataTypes.STRING(500),
    allowNull: false,
  },
  cdn_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  signed_by: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
}, {
  tableName: 'generated_letters',
  timestamps: true,
  createdAt: 'generated_at',
  updatedAt: false,
});

module.exports = GeneratedLetter;