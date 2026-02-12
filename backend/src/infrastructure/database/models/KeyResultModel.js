const mongoose = require('mongoose');

const keyResultSchema = new mongoose.Schema(
  {
    objectiveId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Objective',
      required: [true, 'ID do objetivo é obrigatório.'],
    },
    title: {
      type: String,
      required: [true, 'Título é obrigatório.'],
      maxlength: [200, 'Título não pode exceder 200 caracteres.'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

keyResultSchema.index({ objectiveId: 1 });

module.exports = mongoose.model('KeyResult', keyResultSchema);
