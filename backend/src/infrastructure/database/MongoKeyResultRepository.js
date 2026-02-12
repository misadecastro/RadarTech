const KeyResultRepository = require('../../application/repositories/KeyResultRepository');
const KeyResultModel = require('./models/KeyResultModel');

function toPlainObject(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    objectiveId: doc.objectiveId.toString(),
    title: doc.title,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

class MongoKeyResultRepository extends KeyResultRepository {
  async create(keyResultData) {
    const doc = await KeyResultModel.create(keyResultData);
    return toPlainObject(doc);
  }

  async findByObjectiveId(objectiveId) {
    const docs = await KeyResultModel.find({ objectiveId }).sort({ createdAt: 1 });
    return docs.map(toPlainObject);
  }

  async findById(id) {
    const doc = await KeyResultModel.findById(id);
    return toPlainObject(doc);
  }

  async update(id, keyResultData) {
    const doc = await KeyResultModel.findByIdAndUpdate(id, keyResultData, {
      new: true,
      runValidators: true,
    });
    return toPlainObject(doc);
  }

  async delete(id) {
    await KeyResultModel.findByIdAndDelete(id);
  }

  async deleteByObjectiveId(objectiveId) {
    await KeyResultModel.deleteMany({ objectiveId });
  }
}

module.exports = MongoKeyResultRepository;
