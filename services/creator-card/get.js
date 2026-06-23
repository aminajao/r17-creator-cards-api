const validator = require('@app-core/validator');
const { throwAppError, ERROR_CODE } = require('@app-core/errors');
const { appLogger } = require('@app-core/logger');
const CreatorCardMessages = require('@app/messages/creator-card');
const creatorCardRepository = require('@app/repository/creator-card');

const spec = `root {
  slug string<trim>
  access_code? string<trim>
}`;

const parsedSpec = validator.parse(spec);

function serializeCard(card) {
  const { _id, access_code, __v, ...rest } = card;
  if (rest.service_rates) {
    const sr = rest.service_rates._doc || rest.service_rates;
    const { _id: srId, ...srRest } = sr;
    rest.service_rates = srRest;
  }
  return { id: _id, ...rest };
}

async function getCreatorCard(serviceData, options = {}) {
  let response;

  const data = validator.validate(serviceData, parsedSpec);

  try {
    const card = await creatorCardRepository.findBySlug(data.slug);

    if (!card) {
      const { message, code } = CreatorCardMessages.CARD_NOT_FOUND;
      throwAppError(message, ERROR_CODE.NOTFOUND, { appCode: code });
    }

    if (card.status === 'draft') {
      const { message, code } = CreatorCardMessages.CARD_IS_DRAFT;
      throwAppError(message, ERROR_CODE.NOTFOUND, { appCode: code });
    }

    if (card.access_type === 'private') {
      if (!data.access_code) {
        const { message, code } = CreatorCardMessages.ACCESS_CODE_MISSING;
        throwAppError(message, ERROR_CODE.INVLDREQ, { appCode: code });
      }
      if (data.access_code !== card.access_code) {
        const { message, code } = CreatorCardMessages.ACCESS_CODE_INVALID;
        throwAppError(message, ERROR_CODE.INVLDREQ, { appCode: code });
      }
    }

    response = serializeCard(card);
  } catch (error) {
    appLogger.errorX(error, 'get-creator-card-error');
    throw error;
  }

  return response;
}

module.exports = getCreatorCard;
