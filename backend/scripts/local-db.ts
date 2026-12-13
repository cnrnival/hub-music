/**
 * Hub Music - banco Postgres local embutido
 * Local embedded Postgres for development
 *
 * Baixa os binários do Postgres junto com o pacote `embedded-postgres`,
 * guarda os dados em `.pgdata/` e escuta em 127.0.0.1:55432.
 *
 * Uso: `bun run db:local` (mantenha o processo aberto enquanto usa a API).
 *
 * @languages pt-BR / en-US
 */

import path from 'node:path';
import EmbeddedPostgres from 'embedded-postgres';

const PORT = Number(process.env.LOCAL_PG_PORT ?? 55432);
const DATABASE = process.env.LOCAL_PG_DATABASE ?? 'hubmusic';

async function main() {
  const pg = new EmbeddedPostgres({
    databaseDir: path.resolve(process.cwd(), '.pgdata'),
    user: 'postgres',
    password: 'postgres',
    port: PORT,
    persistent: true,
    autoRehydrateSymlinks: true,
  });

  try {
    await pg.initialise();
    console.log('[db:local] cluster criado em .pgdata');
  } catch (error) {
    // Cluster já inicializado: seguimos para o start.
    console.log('[db:local] cluster existente, reutilizando');
  }

  await pg.start();
  console.log(`[db:local] Postgres pronto em 127.0.0.1:${PORT}`);

  try {
    await pg.createDatabase(DATABASE);
    console.log(`[db:local] banco "${DATABASE}" criado`);
  } catch {
    console.log(`[db:local] banco "${DATABASE}" já existe`);
  }

  const shutdown = async () => {
    console.log('[db:local] parando...');
    await pg.stop();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  // Mantém o processo vivo enquanto o banco estiver em uso.
  await new Promise(() => {});
}

main().catch((error) => {
  console.error('[db:local] falhou:', error);
  process.exit(1);
});
