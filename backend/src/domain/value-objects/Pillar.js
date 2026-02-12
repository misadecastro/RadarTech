const PILLARS = {
  COST_REDUCTION: 'Redução de Custo',
  INNOVATION: 'Inovação',
  PEOPLE_CARE: 'Cuidamos das Pessoas',
};

class Pillar {
  static isValid(pillar) {
    return Object.prototype.hasOwnProperty.call(PILLARS, pillar);
  }

  static getLabel(pillar) {
    return PILLARS[pillar] || null;
  }

  static values() {
    return Object.keys(PILLARS);
  }
}

module.exports = Pillar;
