import { Sequelize } from 'sequelize';
import mysql from 'mysql2/promise';
import { env } from './env.js';

export const sequelize = env.NODE_ENV === 'test'
  ? new Sequelize('sqlite::memory:', { logging: false })
  : new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, {
      host: env.DB_HOST,
      port: env.DB_PORT,
      dialect: 'mysql',
      logging: env.NODE_ENV === 'development' ? console.log : false,
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000
      },
      define: {
        timestamps: true,
        underscored: false
      }
    });

export const initDB = async () => {
  try {
    if (env.NODE_ENV !== 'test') {
      // Ensure database exists on MySQL server
      const connection = await mysql.createConnection({
        host: env.DB_HOST,
        port: env.DB_PORT,
        user: env.DB_USER,
        password: env.DB_PASSWORD
      });

      await connection.query(`CREATE DATABASE IF NOT EXISTS \`${env.DB_NAME}\`;`);
      await connection.end();

      await sequelize.authenticate();
      console.log(`✅ MySQL database '${env.DB_NAME}' connected successfully.`);
    } else {
      await sequelize.authenticate();
    }

    // Sync database tables
    await sequelize.sync();
    if (env.NODE_ENV !== 'test') {
      console.log('✅ Sequelize models synchronized successfully.');
    }
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    throw error;
  }
};
