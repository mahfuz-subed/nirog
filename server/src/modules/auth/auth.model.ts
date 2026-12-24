import { APIError, betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { env } from "../../config/env.js";
import { connectToDatabase } from "../../db/mongo.js";

const database = await connectToDatabase();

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
          return {
            data: {
              ...user,
              role,
              isVerified: false,
              isSuspended: false,
            },
          };
        },
      },
    },
  },
});
