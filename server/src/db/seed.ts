import { ObjectId } from "mongodb";
import { auth } from "../modules/auth/auth.model.js";
import {
  doctorCollection,
  ensureDoctorIndexes,
  type DoctorDocument,
} from "../modules/doctor/doctor.model.js";
import { connectToDatabase } from "./mongo.js";

const database = await connectToDatabase();
const userCollection = database.collection<{
  _id: ObjectId;
  email: string;
  role?: string;
  isVerified?: boolean;
}>("user");

const DOCTOR_COUNT = 18;

const doctorId = (index: number) =>
  new ObjectId(index.toString(16).padStart(24, "0"));
const seedUserId = (index: number) =>
  new ObjectId((1000 + index).toString(16).padStart(24, "0"));

const names = [
  "Dr. Ayesha Rahman",
  "Dr. Imran Hossain",
  "Dr. Sabina Yeasmin",
  "Dr. Tanvir Ahmed",
  "Dr. Nadia Islam",
  "Dr. Rakibul Hasan",
  "Dr. Farhana Akter",
  "Dr. Mahmudul Hasan",
  "Dr. Sharmin Chowdhury",
  "Dr. Belal Uddin",
  "Dr. Rownak Jahan",
  "Dr. Kamruzzaman Shah",
  "Dr. Moushumi Das",
  "Dr. Arif Mahmood",
  "Dr. Sumaiya Islam",
  "Dr. Jahangir Alam",
  "Dr. Shamsunnahar Begum",
  "Dr. Shakil Rahman",
];

const departments = [
  "cardiology",
  "neurology",
  "pediatrics",
  "dermatology",
  "orthopedics",
  "general-medicine",
];

const qualifications = [
  "MBBS, MD (Cardiology)",
  "MBBS, MD (Neurology)",
  "MBBS, DCH (Pediatrics)",
  "MBBS, DDVL (Dermatology)",
  "MBBS, MS (Orthopedics)",
  "MBBS, FCPS (General Medicine)",
];

const locations = ["dhaka", "sylhet", "chittagong", "rajshahi", "khulna"];
const fees = [800, 1000, 600, 1200, 900, 500, 1500, 700, 1100, 650];

async function createAccount(
  name: string,
  email: string,
  password: string,
  role: "admin" | "operator" | "patient",
): Promise<string> {
  const existing = await userCollection.findOne({ email });

  if (!existing) {
    const body = { name, email, password, role };
    const result = await auth.api.signUpEmail({ body });
    if (!result?.user?.id) {
      throw new Error(`Could not create account: ${email}`);
    }
  }

  // Admin cannot be self-registered; the seed updates the role directly.
  await userCollection.updateOne(
    { email },
    { $set: { role, isVerified: role === "operator" } },
  );

  const user = await userCollection.findOne({ email });
  if (!user) throw new Error(`Account missing after seed: ${email}`);
  return user._id.toString();
}

const adminId = await createAccount("Nirog Admin", "admin@nirog.com", "Admin@123", "admin");
const doctorUserId = await createAccount(
  "Dr. Ayesha Rahman",
  "doctor@nirog.com",
  "Doctor@123",
  "operator",
);
await createAccount("Nirog Patient", "patient@nirog.com", "Patient@123", "patient");

await ensureDoctorIndexes();

const seedIds = Array.from({ length: DOCTOR_COUNT }, (_, index) =>
  doctorId(index + 1),
);
await doctorCollection.deleteMany({ _id: { $in: seedIds } });

const now = new Date();
const doctors: DoctorDocument[] = names.map((name, index) => {
  const departmentIndex = index % departments.length;
  const rating = index % 3 === 0 ? undefined : Number((3.8 + (index % 5) * 0.2).toFixed(1));

  return {
    _id: doctorId(index + 1),
    userId: index === 0 ? new ObjectId(doctorUserId) : seedUserId(index + 1),
    name,
    department: departments[departmentIndex],
    location: locations[index % locations.length],
    clinicAffiliation: "Nirog Medical Center",
    fee: fees[index % fees.length],
    ...(rating === undefined ? {} : { rating }),
    qualification: qualifications[departmentIndex],
    registrationNumber: `BMDC-${10000 + index}`,
    isVerified: true,
    isSuspended: false,
    createdAt: now,
    updatedAt: now,
  };
});

await doctorCollection.insertMany(doctors);

const indexNames = (await doctorCollection.indexes()).map((entry) => entry.name);
process.stdout.write(
  `Seeded 3 accounts and ${doctors.length} doctors (admin user: ${adminId}).\n` +
    `Doctor indexes: ${indexNames.join(", ")}\n`,
);

await database.client.close();
