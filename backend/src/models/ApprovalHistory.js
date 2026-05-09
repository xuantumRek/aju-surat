const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ApprovalHistory = sequelize.define('ApprovalHistory', {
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
  actor_user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
  action: {
    type: DataTypes.ENUM('verify', 'approve', 'reject'),
    allowNull: false,
  },
  from_status: {
    type: DataTypes.STRING(20),
    allowNull: false,
  },
  to_status: {
    type: DataTypes.STRING(20),
    allowNull: false,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'approval_history',
  timestamps: true,
  createdAt: 'acted_at',
  updatedAt: false,
});

module.exports = ApprovalHistory;