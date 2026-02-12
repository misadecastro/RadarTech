const mongoose = require('mongoose');

const objectiveSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Título é obrigatório.'],
      maxlength: [200, 'Título não pode exceder 200 caracteres.'],
      trim: true,
    },
    pillar: {
      type: String,
      required: [true, 'Pilar é obrigatório.'],
      enum: {
        values: ['COST_REDUCTION', 'INNOVATION', 'PEOPLE_CARE'],
        message: 'Pilar inválido. Valores aceitos: COST_REDUCTION, INNOVATION, PEOPLE_CARE.',
      },
    },
    description: {
      type: String,
      maxlength: [1000, 'Descrição não pode exceder 1000 caracteres.'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

objectiveSchema.index({ pillar: 1 });

module.exports = mongoose.model('Objective', objectiveSchema);
