const { app, ensureConnected } = require('../server');

module.exports = async (req, res) => {
  await ensureConnected();
  return app(req, res);
};
