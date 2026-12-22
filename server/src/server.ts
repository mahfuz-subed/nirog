import { app } from "./app.js";
import { ensureAppointmentIndexes } from "./modules/appointment/appointment.model.js";
import { env } from "./config/env.js";
import { connectToDatabase } from "./db/mongo.js";
import { ensureDepartmentIndexes } from "./modules/department/department.model.js";
import { ensureDoctorIndexes } from "./modules/doctor/doctor.model.js";
import { ensureSlotIndexes } from "./modules/slot/slot.model.js";
import { ensureTransactionIndexes } from "./modules/payments/transaction.model.js";

async function start(): Promise<void> {
  await connectToDatabase();
  await ensureDepartmentIndexes();
  await ensureDoctorIndexes();
  await ensureSlotIndexes();
  await ensureAppointmentIndexes();
  await ensureTransactionIndexes();
  app.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
  });
}

start().catch(() => {
  process.exitCode = 1;
});
