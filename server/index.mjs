import { createApiServer } from "./app.mjs";

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? "127.0.0.1";
const server = createApiServer();

server.listen(port, host, () => {
  console.log(`Ice Cream World API listening at http://${host}:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    server.close(() => {
      server.database.close();
      process.exit(0);
    });
  });
}
