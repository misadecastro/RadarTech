const mongoose = require('mongoose');

const initiativeSchema = new mongoose.Schema(
  {
    keyResultId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'KeyResult',
      required: [true, 'ID do resultado chave é obrigatório.'],
    },
    title: {
      type: String,
      required: [true, 'Título é obrigatório.'],
      maxlength: [500, 'Título não pode exceder 500 caracteres.'],
      trim: true,
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ['IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
        message: 'Status inválido. Valores aceitos: IN_PROGRESS, COMPLETED, CANCELLED.',
      },
      default: 'IN_PROGRESS',
    },
    progress: {
      type: Number,
      required: true,
      min: [0, 'Progresso deve ser entre 0 e 100.'],
      max: [100, 'Progresso deve ser entre 0 e 100.'],
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Progresso deve ser um número inteiro.',
      },
    },
  },
  {
    timestamps: true,
  }
);

initiativeSchema.index({ keyResultId: 1 });

module.exports = mongoose.model('Initiative', initiativeSchema);
