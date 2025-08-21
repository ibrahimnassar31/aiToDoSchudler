import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import cookieParser from 'cookie-parser';
import 'dotenv/config';

import { loadEnv } from './config/env.js';
import { connectMongo } from './config/mongo.js';
import routes from './routes/index.js';
import errorHandler from './middlewares/error.js';

loadEnv();



const app = express();

app.set('trust proxy', 1); 

app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_ORIGIN?.split(',') || ['http://localhost:3000','http://127.0.0.1:3000'],
  credentials: true
}));
app.use(cookieParser());           

app.use(cors());
app.use(helmet());
app.use(pinoHttp());



app.use('/api', routes);
app.use(errorHandler);

const PORT = process.env.PORT || 4000;

connectMongo()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Mongo connection failed:', err);
    process.exit(1);
  });
