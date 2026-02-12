const STATUSES = {
  IN_PROGRESS: 'Em Andamento',
  COMPLETED: 'Concluído',
  CANCELLED: 'Cancelado',
};

class InitiativeStatus {
  static isValid(status) {
    return Object.prototype.hasOwnProperty.call(STATUSES, status);
  }

  static getLabel(status) {
    return STATUSES[status] || null;
  }

  static values() {
    return Object.keys(STATUSES);
  }
}

module.exports = InitiativeStatus;
