const serverless = require('serverless-http');
const connectDB = require('../../config/db');
const app = require('../../server');

let dbConnection;

const handler = serverless(app);

exports.handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;

  try {
    if (!dbConnection) {
      dbConnection = connectDB();
    }

    await dbConnection;
    return await handler(event, context);
  } catch (error) {
    console.error('API Error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Internal Server Error' })
    };
  }
};