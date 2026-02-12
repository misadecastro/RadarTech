const InitiativeRepository = require('../../application/repositories/InitiativeRepository');
const InitiativeModel = require('./models/InitiativeModel');

function toPlainObject(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    keyResultId: doc.keyResultId.toString(),
    title: doc.title,
    status: doc.status,
    progress: doc.progress,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

class MongoInitiativeRepository extends InitiativeRepository {
  async create(initiativeData) {
    const doc = await InitiativeModel.create(initiativeData);
    return toPlainObject(doc);
  }

  async findByKeyResultId(keyResultId) {
    const docs = await InitiativeModel.find({ keyResultId }).sort({ createdAt: 1 });
    return docs.map(toPlainObject);
  }

  async findById(id) {
    const doc = await InitiativeModel.findById(id);
    return toPlainObject(doc);
  }

  async update(id, initiativeData) {
    const doc = await InitiativeModel.findByIdAndUpdate(id, initiativeData, {
      new: true,
      runValidators: true,
    });
    return toPlainObject(doc);
  }

  async delete(id) {
    await InitiativeModel.findByIdAndDelete(id);
  }

  async deleteByKeyResultId(keyResultId) {
    await InitiativeModel.deleteMany({ keyResultId });
  }
}

module.exports = MongoInitiativeRepository;
