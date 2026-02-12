const ObjectiveRepository = require('../../application/repositories/ObjectiveRepository');
const ObjectiveModel = require('./models/ObjectiveModel');

function toPlainObject(doc) {
  if (!doc) return null;
  const obj = {
    id: doc._id.toString(),
    title: doc.title,
    pillar: doc.pillar,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
  if (doc.description) {
    obj.description = doc.description;
  }
  return obj;
}

class MongoObjectiveRepository extends ObjectiveRepository {
  async create(objectiveData) {
    const doc = await ObjectiveModel.create(objectiveData);
    return toPlainObject(doc);
  }

  async findAll() {
    const docs = await ObjectiveModel.find().sort({ createdAt: -1 });
    return docs.map(toPlainObject);
  }

  async findById(id) {
    const doc = await ObjectiveModel.findById(id);
    return toPlainObject(doc);
  }

  async update(id, objectiveData) {
    const doc = await ObjectiveModel.findByIdAndUpdate(id, objectiveData, {
      new: true,
      runValidators: true,
    });
    return toPlainObject(doc);
  }

  async delete(id) {
    await ObjectiveModel.findByIdAndDelete(id);
  }
}

module.exports = MongoObjectiveRepository;
