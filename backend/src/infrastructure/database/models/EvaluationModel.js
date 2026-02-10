const mongoose = require('mongoose');

const evaluationSchema = new mongoose.Schema(
  {
    month: {
      type: Number,
      required: [true, 'Mês é obrigatório.'],
      min: [1, 'Mês deve ser entre 1 e 12.'],
      max: [12, 'Mês deve ser entre 1 e 12.'],
      validate: {
        validator: Number.isInteger,
        message: 'Mês deve ser um número inteiro.',
      },
    },
    year: {
      type: Number,
      required: [true, 'Ano é obrigatório.'],
      min: [2020, 'Ano deve ser entre 2020 e 2100.'],
      max: [2100, 'Ano deve ser entre 2020 e 2100.'],
      validate: {
        validator: Number.isInteger,
        message: 'Ano deve ser um número inteiro.',
      },
    },
    costReductionScore: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Pontuação deve ser entre 0 e 10.'],
      max: [10, 'Pontuação deve ser entre 0 e 10.'],
      validate: {
        validator: Number.isInteger,
        message: 'Pontuação deve ser um número inteiro.',
      },
    },
    peopleCareScore: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Pontuação deve ser entre 0 e 10.'],
      max: [10, 'Pontuação deve ser entre 0 e 10.'],
      validate: {
        validator: Number.isInteger,
        message: 'Pontuação deve ser um número inteiro.',
      },
    },
    innovationScore: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Pontuação deve ser entre 0 e 10.'],
      max: [10, 'Pontuação deve ser entre 0 e 10.'],
      validate: {
        validator: Number.isInteger,
        message: 'Pontuação deve ser um número inteiro.',
      },
    },
    positivePoints: {
      type: String,
      default: '',
      maxlength: [5000, 'Pontos positivos não pode exceder 5000 caracteres.'],
    },
    negativePoints: {
      type: String,
      default: '',
      maxlength: [5000, 'Pontos negativos não pode exceder 5000 caracteres.'],
    },
  },
  {
    timestamps: true,
  }
);

evaluationSchema.index({ year: -1, month: -1 }, { unique: true });

module.exports = mongoose.model('Evaluation', evaluationSchema);
