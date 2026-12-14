
const app = require('../backend/app');
const connectDB = require('../backend/config/db');

module.exports = async (req, res) => {
  try {
    await connectDB();
    return app(req, res);
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({
      message: 'Server error'
    });
  }
};
