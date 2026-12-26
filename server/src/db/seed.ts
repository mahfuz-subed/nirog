import { ObjectId } from "mongodb";
import { auth } from "../modules/auth/auth.model.js";
import {
  doctorCollection,
  ensureDoctorIndexes,
  type DoctorDocument,
} from "../modules/doctor/doctor.model.js";
import {
  ensureSlotIndexes,
  slotCollection,
  type SlotDocument,
} from "../modules/slot/slot.model.js";
import {
  departmentCollection,
  ensureDepartmentIndexes,
} from "../modules/department/department.model.js";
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
const seedSlotId = (doctorIndex: number, dayIndex: number) =>
  new ObjectId((20000 + doctorIndex * 10 + dayIndex).toString(16).padStart(24, "0"));

function upcomingDate(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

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

const unsplashPortrait = (id: string) =>
  `https://images.unsplash.com/${id}?w=800&h=800&fit=crop&crop=faces&q=85`;
const pexelsPortrait = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=800`;

const profileImages = [
  unsplashPortrait("photo-1559839734-2b71ea197ec2"),
  unsplashPortrait("photo-1612349317150-e413f6a5b16d"),
  pexelsPortrait(5215024),
  pexelsPortrait(5452293),
  unsplashPortrait("photo-1594824476967-48c8b964273f"),
  unsplashPortrait("photo-1622253692010-333f2da6031d"),
  pexelsPortrait(4173251),
  pexelsPortrait(8460157),
  unsplashPortrait("photo-1537368910025-700350fe46c7"),
  unsplashPortrait("photo-1582750433449-648ed127bb54"),
  pexelsPortrait(5998474),
  pexelsPortrait(8376274),
  unsplashPortrait("photo-1651008376811-b90baee60c1f"),
  unsplashPortrait("photo-1622902046580-2b47f47f5471"),
  pexelsPortrait(6749777),
  pexelsPortrait(8460159),
  unsplashPortrait("photo-1623854767648-e7bb8009f0db"),
  pexelsPortrait(7578803),
];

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
await ensureDepartmentIndexes();

const baseDepartments = [
  {
    name: "Cardiology",
    slug: "cardiology",
    description: "Heart rhythm, blood pressure and cardiac care",
    icon: "heart-pulse",
  },
  {
    name: "Neurology",
    slug: "neurology",
    description: "Headache, epilepsy, stroke and nerve disorders",
    icon: "brain",
  },
  {
    name: "Pediatrics",
    slug: "pediatrics",
    description: "Infant, child and adolescent health",
    icon: "baby",
  },
  {
    name: "Dermatology",
    slug: "dermatology",
    description: "Skin, hair and nail conditions",
    icon: "sparkles",
  },
  {
    name: "Orthopedics",
    slug: "orthopedics",
    description: "Bone, joint, fracture and sports injuries",
    icon: "bone",
  },
  {
    name: "General Medicine",
    slug: "general-medicine",
    description: "Fever, common illness and ongoing care",
    icon: "stethoscope",
  },
];

for (const department of baseDepartments) {
  await departmentCollection.updateOne(
    { slug: department.slug },
    {
      $setOnInsert: {
        ...department,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    },
    { upsert: true },
  );
}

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
    profileImage: profileImages[index],
    isVerified: true,
    isSuspended: false,
    createdAt: now,
    updatedAt: now,
  };
});

await doctorCollection.insertMany(doctors);

await ensureSlotIndexes();

const slotTimes = [
  { startTime: "09:30", endTime: "10:00", mode: "Online" as const },
  { startTime: "11:00", endTime: "11:30", mode: "In-Person" as const },
  { startTime: "15:00", endTime: "15:30", mode: "Online" as const },
];
const seededSlotIds = doctors.flatMap((_, doctorIndex) =>
  slotTimes.map((_, dayIndex) => seedSlotId(doctorIndex + 1, dayIndex + 1)),
);
await slotCollection.deleteMany({ _id: { $in: seededSlotIds } });

const slots: SlotDocument[] = doctors.flatMap((doctor, doctorIndex) =>
  slotTimes.map((time, dayIndex) => ({
    _id: seedSlotId(doctorIndex + 1, dayIndex + 1),
    doctorId: doctorId(doctorIndex + 1),
    doctorName: doctor.name,
    clinicAffiliation: doctor.clinicAffiliation,
    date: upcomingDate(dayIndex + 1),
    startTime: time.startTime,
    endTime: time.endTime,
    fee: doctor.fee,
    mode: time.mode,
    createdAt: now,
    updatedAt: now,
  })),
);
await slotCollection.insertMany(slots);

const indexNames = (await doctorCollection.indexes()).map((entry) => entry.name);
process.stdout.write(
  `Seeded 3 accounts, ${baseDepartments.length} base departments, ${doctors.length} doctors and ${slots.length} slots ` +
    `(admin user: ${adminId}).\nDoctor indexes: ${indexNames.join(", ")}\n`,
);

await database.client.close();
