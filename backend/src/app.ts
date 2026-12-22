import express from 'express';
import ideaRoutes from './ideas/routes.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.use(express.json());

app.use('/api/ideas', ideaRoutes);
app.use('/api', notFound);

app.use(errorHandler);

export default app;
