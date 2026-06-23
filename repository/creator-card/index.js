const repositoryFactory = require('@app-core/repository-factory');

const repo = repositoryFactory('CreatorCard');

async function create(data) {
  return repo.create(data);
}

async function findBySlug(slug) {
  return repo.findOne({ query: { slug, deleted: null } });
}

async function findBySlugForWrite(slug) {
  return repo.findOne({ query: { slug } });
}

async function softDeleteBySlug(slug) {
  return repo.updateOne({
    query: { slug, deleted: null },
    updateValues: { deleted: Date.now(), updated: Date.now() },
  });
}

module.exports = { create, findBySlug, findBySlugForWrite, softDeleteBySlug };
