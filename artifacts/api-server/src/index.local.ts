import app from "./app";
import { logger } from "./lib/logger";
import { seedDatabase } from "./seed";

const port = Number(process.env["PORT"] ?? "3001");

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${process.env["PORT"]}"`);
}

app.listen(port, async (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
  await seedDatabase();
});
