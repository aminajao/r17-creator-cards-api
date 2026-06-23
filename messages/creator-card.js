module.exports = {
  SLUG_NOT_UNIQUE: { message: 'Slug is already taken', code: 'SL02' },
  ACCESS_CODE_REQUIRED: { message: 'access_code is required when access_type is private', code: 'AC01' },
  ACCESS_CODE_NOT_ALLOWED: { message: 'access_code can only be set on private cards', code: 'AC05' },
  CARD_NOT_FOUND: { message: 'Creator card not found', code: 'NF01' },
  CARD_IS_DRAFT: { message: 'Creator card not found', code: 'NF02' },
  ACCESS_CODE_MISSING: { message: 'This card is private. An access code is required', code: 'AC03' },
  ACCESS_CODE_INVALID: { message: 'Invalid access code', code: 'AC04' },
};
