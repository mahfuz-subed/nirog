import { ObjectId } from "mongodb";
import { APIError, betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { env } from "../../config/env.js";
import { connectToDatabase } from "../../db/mongo.js";
import { upsertDoctorProfile } from "../doctor/doctor.service.js";

const database = await connectToDatabase();

interface DoctorSignupInput {
  name: string;
  department: string;
  location: string;
  clinicAffiliation: string;
  fee: number;
  qualification: string;
  registrationNumber: string;
  bio?: string;
  profileImage?: string;
  licenseDocumentUrl?: string;
}

function parseDoctorSignup(
  body: Record<string, unknown> | undefined,
): DoctorSignupInput {
  const text = (key: string): string =>
    typeof body?.[key] === "string" ? (body[key] as string).trim() : "";
  const fee = Number(body?.fee);
  const name = text("name");
  const department = text("department");
  const location = text("location");
  const clinicAffiliation = text("clinicAffiliation");
  const qualification = text("qualification");
  const registrationNumber = text("registrationNumber");

  if (
    !name ||
    !department ||
    !location ||
    !clinicAffiliation ||
    !qualification ||
    !registrationNumber ||
    !Number.isFinite(fee) ||
    fee < 0
  ) {
    throw new APIError("BAD_REQUEST", {
      message: "Doctor profile details are required to create a doctor account",
    });
  }

  return {
    name,
    department,
    location,
    clinicAffiliation,
    fee,
    qualification,
    registrationNumber,
    ...(text("bio") ? { bio: text("bio") } : {}),
    ...(text("profileImage") ? { profileImage: text("profileImage") } : {}),
    ...(text("licenseDocumentUrl")
      ? { licenseDocumentUrl: text("licenseDocumentUrl") }
      : {}),
  };
}

export const auth = betterAuth({
  appName: "Nirog",
  secret: env.betterAuthSecret,
  baseURL: env.betterAuthUrl,
  trustedOrigins: [env.clientOrigin],
  database: mongodbAdapter(database),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  socialProviders: {
    google: {
      clientId: env.googleClientId,
      clientSecret: env.googleClientSecret,
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "patient",
        input: true,
      },
      isVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      isSuspended: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: false,
      },
      bio: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, context) => {
          const password = (
            context?.body as { password?: unknown } | undefined
          )?.password;

          if (
            typeof password === "string" &&
            (password.length < 6 ||
              !/[A-Z]/.test(password) ||
              !/[a-z]/.test(password))
          ) {
            throw new APIError("BAD_REQUEST", {
              message:
                "Password must be at least 6 characters and include an uppercase and a lowercase letter",
            });
          }

          const requestedRole = (user as { role?: string }).role;
          const role = requestedRole === "operator" ? "operator" : "patient";
          if (role === "operator") {
            parseDoctorSignup(context?.body as Record<string, unknown> | undefined);
          }
          return {
            data: {
              ...user,
              role,
              isVerified: false,
              isSuspended: false,
            },
          };
        },
        after: async (user, context) => {
          const requestedRole = (
            context?.body as { role?: unknown } | undefined
          )?.role;
          if (requestedRole !== "operator" || !ObjectId.isValid(user.id)) return;

          const input = parseDoctorSignup(
            context?.body as Record<string, unknown> | undefined,
          );
          await upsertDoctorProfile(new ObjectId(user.id), input);
        },
      },
    },
  },
});
