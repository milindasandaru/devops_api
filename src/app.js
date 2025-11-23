import express from 'express';

const app = express();
app.get('/', (req, res) => {
  res.status(200).send('Hello, DevOps API is running!');
});

export default app;
