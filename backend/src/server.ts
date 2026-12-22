import app from './app.js';
import { initDatabase } from './models/index.js';

const PORT = Number(process.env.PORT) || 3000;

// Garante que as tabelas existem antes de aceitar requisições
await initDatabase();

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});
