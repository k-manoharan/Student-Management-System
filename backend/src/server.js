require('dotenv').config();
const app = require('./app');
const { checkConnection } = require('./config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await checkConnection();
    console.log('MySQL database connection verified.');
  } catch (error) {
    console.warn(`Warning: MySQL connection failed (${error.message}). API will start, but database requests will fail until MySQL is configured.`);
  }

  app.listen(PORT, () => {
    console.log(`CampusEnroll backend running on port ${PORT}`);
  });
}

startServer();
