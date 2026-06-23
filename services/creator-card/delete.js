const validator = require('@app-core/validator');
const { throwAppError, ERROR_CODE } = require('@app-core/errors');
const { appLogger } = require('@app-core/logger');
const CreatorCardMessages = require('@app/messages/creator-card');
const creatorCardRepository = require('@app/repository/creator-card');

const spec = `root {
  slug string<trim>
  creator_reference string<trim|length:20>
}`;

const parsedSpec = validator.parse(spec);

function serializeCard(card, overrides = {}) {
  const { _id, __v, ...rest } = card;
  if (rest.service_rates) {
    const sr = rest.service_rates._doc || rest.service_rates;
    const { _id: srId, ...srRest } = sr;
    rest.service_rates = srRest;
  }
  return { id: _id, ...rest, ...overrides };
}

async function deleteCreatorCard(serviceData, options = {}) {
  let response;

  const data = validator.validate(serviceData, parsedSpec);

  try {
    const card = await creatorCardRepository.findBySlug(data.slug);

    if (!card) {
      const { message, code } = CreatorCardMessages.CARD_NOT_FOUND;
      throwAppError(message, ERROR_CODE.NOTFOUND, { appCode: code });
    }

    if (card.creator_reference !== data.creator_reference) {
      throwAppError('creator_reference does not match the card.', ERROR_CODE.INVLDREQ);
    }

    const deletedAt = Date.now();

    await creatorCardRepository.softDeleteBySlug(data.slug);

    response = serializeCard(card, { deleted: deletedAt });
  } catch (error) {
    appLogger.errorX(error, 'delete-creator-card-error');
    throw error;
  }

  return response;
}

module.exports = deleteCreatorCard;
