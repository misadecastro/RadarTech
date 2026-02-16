class DashboardController {
  constructor({ getDashboard }) {
    this.getDashboard = getDashboard;
  }

  async getSummary(req, res, next) {
    try {
      const result = await this.getDashboard.execute();
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = DashboardController;
