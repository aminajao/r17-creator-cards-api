const validator = require('@app-core/validator');
const { throwAppError, ERROR_CODE } = require('@app-core/errors');
const { ulid, randomBytes } = require('@app-core/randomness');
const { appLogger } = require('@app-core/logger');
const CreatorCardMessages = require('@app/messages/creator-card');
const creatorCardRepository = require('@app/repository/creator-card');

const spec = `root {
  title string<trim|minLength:3|maxLength:100>
  description? string<trim|maxLength:500>
  slug? string<trim|minLength:5|maxLength:50>
  creator_reference string<trim|length:20>
  links[]? {
    title string<trim|minLength:1|maxLength:100>
    url string<trim|maxLength:200>
  }
  service_rates? {
    currency string(NGN|USD|GBP|GHS)
    rates[] {
      name string<trim|minLength:3|maxLength:100>
      description string<trim|maxLength:250>
      amount number<min:1>
    }
  }
  status string(draft|published)
  access_type? string(public|private)
  access_code? string<trim|length:6>
}`;

const parsedSpec = validator.parse(spec);

function serializeCard(card) {
  const { _id, __v, ...rest } = card;
  if (rest.service_rates) {
    const sr = rest.service_rates._doc || rest.service_rates;
    const { _id: srId, ...srRest } = sr;
    rest.service_rates = srRest;
  }
  return { id: _id, ...rest };
}

function generateSlugFromTitle(title) {
  const mapped = title
    .toLowerCase()
    .split('')
    .map((c) => (c === ' ' || c === '\t' ? '-' : c))
    .filter((c) => 'abcdefghijklmnopqrstuvwxyz0123456789-_'.includes(c))
    .join('');

  // collapse consecutive hyphens into one
  const parts = mapped.split('-').filter((p) => p.length > 0);
  return parts.join('-');
}

function randomAlphanumeric(length) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = require('crypto').randomBytes(length);
  return Array.from(bytes)
    .map((b) => chars[b % chars.length])
    .join('');
}

async function resolveSlug(rawSlug) {
  const existing = await creatorCardRepository.findBySlugForWrite(rawSlug);
  if (existing) {
    return `${rawSlug}-${randomAlphanumeric(6)}`;
  }
  return rawSlug;
}

async function createCreatorCard(serviceData, options = {}) {
  let response;

  const data = validator.validate(serviceData, parsedSpec);

  try {
    const accessType = data.access_type || 'public';

    if (accessType === 'private' && !data.access_code) {
      const { message, code } = CreatorCardMessages.ACCESS_CODE_REQUIRED;
      throwAppError(message, ERROR_CODE.INVLDDATA, { appCode: code });
    }

    if (accessType === 'public' && data.access_code) {
      const { message, code } = CreatorCardMessages.ACCESS_CODE_NOT_ALLOWED;
      throwAppError(message, ERROR_CODE.INVLDDATA, { appCode: code });
    }

    if (data.service_rates && (!data.service_rates.rates || data.service_rates.rates.length === 0)) {
      throwAppError('service_rates.rates must not be empty when service_rates is provided.', ERROR_CODE.INVLDDATA);
    }

    if (data.links) {
      for (const link of data.links) {
        if (!link.url.startsWith('http://') && !link.url.startsWith('https://')) {
          throwAppError('Each link URL must start with http:// or https://', ERROR_CODE.INVLDDATA);
        }
      }
    }

    let slug;

    if (data.slug) {
      const taken = await creatorCardRepository.findBySlugForWrite(data.slug);
      if (taken) {
        const { message, code } = CreatorCardMessages.SLUG_NOT_UNIQUE;
        throwAppError(message, ERROR_CODE.DUPLRCRD, { appCode: code });
      }
      slug = data.slug;
    } else {
      const baseSlug = generateSlugFromTitle(data.title);
      const candidateSlug = baseSlug.length < 5 ? `${baseSlug}-${randomAlphanumeric(6)}` : baseSlug;
      slug = await resolveSlug(candidateSlug);
    }

    const card = await creatorCardRepository.create({
      _id: ulid(),
      title: data.title,
      description: data.description || null,
      slug,
      creator_reference: data.creator_reference,
      links: data.links || [],
      service_rates: data.service_rates || null,
      status: data.status,
      access_type: accessType,
      access_code: data.access_code || null,
      deleted: null,
    });

    response = serializeCard(card);
  } catch (error) {
    appLogger.errorX(error, 'create-creator-card-error');
    throw error;
  }

  return response;
}

module.exports = createCreatorCard;
