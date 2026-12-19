import { app } from "./app.js";
import { env } from "./config/env.js";
import { connectToDatabase } from "./db/mongo.js";
import { ensureDoctorIndexes } from "./modules/doctor/doctor.model.js";

async function start(): Promise<void> {
  await connectToDatabase();
  await ensureDoctorIndexes();
  app.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
  });
}

start().catch(() => {
  process.exitCode = 1;
});
