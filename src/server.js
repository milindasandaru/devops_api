import app from './app.js';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`DevOps API server is running on http://localhost:${PORT}`);
});

export default app;
