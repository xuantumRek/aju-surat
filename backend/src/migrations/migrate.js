require('dotenv').config();
const { sequelize } = require('../models');

const migrate = async () => {
  try {
    console.log('Running migration...');
    
    await sequelize.authenticate();
    console.log('Database connected');
    
    // Sync all models (create tables)
    await sequelize.sync({ alter: false });
    console.log('All tables created/synchronized');
    
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

migrate();