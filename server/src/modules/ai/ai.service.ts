import { GoogleGenAI, Type } from "@google/genai";
import type { ObjectId } from "mongodb";
import { env } from "../../config/env.js";
import { AppError } from "../../middlewares/error.js";
import {
  doctorCollection,
  type DoctorDocument,
} from "../doctor/doctor.model.js";

export const DEPARTMENT_SLUGS = [
  "cardiology",
  "neurology",
  "pediatrics",
  "dermatology",
  "orthopedics",
  "general-medicine",
] as const;

export type DepartmentSlug = (typeof DEPARTMENT_SLUGS)[number];

export const MEDICAL_DISCLAIMER =
  "AI guidance is for informational purposes only and is not a medical diagnosis or a substitute for professional medical advice. If symptoms are severe or worsening, seek immediate in-person care or contact emergency services.";

const SYSTEM_INSTRUCTION = [
  "You are the Nirog AI Health Assistant.",
  "Give brief initial triage guidance in 2-4 short sentences based on the user's symptoms or question.",
  "Never state a definitive diagnosis, never prescribe medication or dosage, and never claim to replace a clinician.",
  "If the description suggests an emergency (such as chest pain with breathing difficulty, stroke signs, or severe bleeding), advise immediate emergency care.",
  `Choose exactly one suggestedDepartment from: ${DEPARTMENT_SLUGS.join(", ")}.`,
  "Return JSON only with two string fields: guidance and suggestedDepartment.",
].join(" ");

export interface AiSpecialist {
  _id: string;
  name: string;
  department: string;
  location: string;
  clinicAffiliation: string;
  fee: number;
  rating?: number;
  qualification: string;
  registrationNumber: string;
  profileImage?: string;
}

export interface AiChatResult {
  guidance: string;
  suggestedDepartment: DepartmentSlug;
  specialists: AiSpecialist[];
  disclaimer: string;
}

function invalidResponse(): AppError {
  return new AppError(
    500,
    "AI_RESPONSE_INVALID",
    "Could not process AI guidance",
  );
}

function parseModelReply(text: string | undefined): {
  guidance: string;
  suggestedDepartment: DepartmentSlug;
} {
  if (!text) throw invalidResponse();

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw invalidResponse();
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw invalidResponse();
  }

  const record = parsed as Record<string, unknown>;
  const guidance = record.guidance;
  const slug = record.suggestedDepartment;

  if (
    typeof guidance !== "string" ||
    guidance.trim() === "" ||
    typeof slug !== "string" ||
    !DEPARTMENT_SLUGS.includes(slug as DepartmentSlug)
  ) {
    throw invalidResponse();
  }

  return {
    guidance: guidance.trim(),
    suggestedDepartment: slug as DepartmentSlug,
  };
}

async function listSpecialists(
  department: DepartmentSlug,
): Promise<AiSpecialist[]> {
  const doctors = await doctorCollection
    .find(
      { department, isVerified: true, isSuspended: false },
      {
        projection: {
          name: 1,
          department: 1,
          location: 1,
          clinicAffiliation: 1,
          fee: 1,
          rating: 1,
          qualification: 1,
          registrationNumber: 1,
          profileImage: 1,
        },
      },
    )
    .sort({ rating: -1, name: 1 })
    .limit(3)
    .toArray();

  const found = doctors.filter(
    (doc): doc is DoctorDocument & { _id: ObjectId } => doc._id !== undefined,
  );

  return found.map((doc) => ({
    _id: doc._id.toString(),
    name: doc.name,
    department: doc.department,
    location: doc.location,
    clinicAffiliation: doc.clinicAffiliation,
    fee: doc.fee,
    rating: doc.rating,
    qualification: doc.qualification,
    registrationNumber: doc.registrationNumber,
    profileImage: doc.profileImage,
  }));
}

export async function generateAiGuidance(
  message: string,
): Promise<AiChatResult> {
  if (!env.aiApiKey || !env.aiModel) {
    throw new AppError(
      500,
      "AI_NOT_CONFIGURED",
      "AI assistant is not configured on the server",
    );
  }

  const ai = new GoogleGenAI({ apiKey: env.aiApiKey });

  let replyText: string | undefined;
  try {
    const response = await ai.models.generateContent({
      model: env.aiModel,
      contents: message,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.3,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            guidance: { type: Type.STRING },
            suggestedDepartment: {
              type: Type.STRING,
              format: "enum",
              enum: [...DEPARTMENT_SLUGS],
            },
          },
          required: ["guidance", "suggestedDepartment"],
        },
      },
    });
    replyText = response.text;
  } catch (caught) {
    const reason =
      caught instanceof Error
        ? `${caught.name}: ${caught.message}`
        : "UnknownError";
    const isRateLimited =
      caught instanceof Error &&
      (caught.message.includes('"code":429') ||
        caught.message.includes("RESOURCE_EXHAUSTED"));

    if (isRateLimited) {
      throw new AppError(
        500,
        "AI_RATE_LIMITED",
        "The AI assistant has reached its free usage limit for now — please try again shortly or browse specialists directly.",
        reason,
      );
    }

    throw new AppError(
      500,
      "AI_UNAVAILABLE",
      "AI assistant is temporarily unavailable",
      reason,
    );
  }

  const { guidance, suggestedDepartment } = parseModelReply(replyText);
  const specialists = await listSpecialists(suggestedDepartment);

  return {
    guidance,
    suggestedDepartment,
    specialists,
    disclaimer: MEDICAL_DISCLAIMER,
  };
}
