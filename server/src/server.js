import app from './app.js';
import { testDbConnection } from './prisma/client.js';

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

app.listen(PORT, async () => {
  console.log(`\n======================================================`);
  console.log(`🚀 Restro Express Server running on http://localhost:${PORT}`);
  console.log(`📡 Client URL allowed: ${CLIENT_URL}`);
  console.log(`🗄️  Prisma Database configured`);
  console.log(`======================================================\n`);

  await testDbConnection();
});
