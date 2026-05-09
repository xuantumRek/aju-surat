const { sequelize } = require('../config/database');

const User = require('./User');
const LetterType = require('./LetterType');
const RequiredDocument = require('./RequiredDocument');
const LetterRequest = require('./LetterRequest');
const RequestDocument = require('./RequestDocument');
const ApprovalHistory = require('./ApprovalHistory');
const GeneratedLetter = require('./GeneratedLetter');

// Associations

// LetterType <-> RequiredDocument (one-to-many)
LetterType.hasMany(RequiredDocument, { foreignKey: 'letter_type_id', as: 'requiredDocuments' });
RequiredDocument.belongsTo(LetterType, { foreignKey: 'letter_type_id', as: 'letterType' });

// LetterType <-> LetterRequest (one-to-many)
LetterType.hasMany(LetterRequest, { foreignKey: 'letter_type_id', as: 'requests' });
LetterRequest.belongsTo(LetterType, { foreignKey: 'letter_type_id', as: 'letterType' });

// User <-> LetterRequest (verified_by)
User.hasMany(LetterRequest, { foreignKey: 'verified_by', as: 'verifiedRequests' });
LetterRequest.belongsTo(User, { foreignKey: 'verified_by', as: 'verifier' });

// LetterRequest <-> RequestDocument (one-to-many)
LetterRequest.hasMany(RequestDocument, { foreignKey: 'letter_request_id', as: 'documents' });
RequestDocument.belongsTo(LetterRequest, { foreignKey: 'letter_request_id', as: 'request' });

// RequiredDocument <-> RequestDocument
RequiredDocument.hasMany(RequestDocument, { foreignKey: 'required_document_id', as: 'uploadedDocuments' });
RequestDocument.belongsTo(RequiredDocument, { foreignKey: 'required_document_id', as: 'requirement' });

// LetterRequest <-> ApprovalHistory (one-to-many)
LetterRequest.hasMany(ApprovalHistory, { foreignKey: 'letter_request_id', as: 'history' });
ApprovalHistory.belongsTo(LetterRequest, { foreignKey: 'letter_request_id', as: 'request' });

// User <-> ApprovalHistory (actor)
User.hasMany(ApprovalHistory, { foreignKey: 'actor_user_id', as: 'actions' });
ApprovalHistory.belongsTo(User, { foreignKey: 'actor_user_id', as: 'actor' });

// LetterRequest <-> GeneratedLetter (one-to-one)
LetterRequest.hasOne(GeneratedLetter, { foreignKey: 'letter_request_id', as: 'generatedLetter' });
GeneratedLetter.belongsTo(LetterRequest, { foreignKey: 'letter_request_id', as: 'request' });

// User <-> GeneratedLetter (signed_by)
User.hasMany(GeneratedLetter, { foreignKey: 'signed_by', as: 'signedLetters' });
GeneratedLetter.belongsTo(User, { foreignKey: 'signed_by', as: 'signer' });

module.exports = {
  sequelize,
  User,
  LetterType,
  RequiredDocument,
  LetterRequest,
  RequestDocument,
  ApprovalHistory,
  GeneratedLetter,
};