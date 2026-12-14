require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// Remind the developer to configure a real JWT secret in .env
if (!process.env.JWT_SECRET) {
  console.warn('[Warning] JWT_SECRET is not set. Copy .env.example to .env and set a secret.');
}

// Connect to MongoDB and start HTTP server
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`===============================================`);
      console.log(` DineSync Server running on http://localhost:${PORT}`);
      console.log(` API:            http://localhost:${PORT}/api`);
      console.log(` React frontend: run "npm run dev" in frontend-react (http://localhost:5173)`);
      console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`===============================================`);
    });
  } catch (error) {
    console.error(`Failed to start DineSync server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
