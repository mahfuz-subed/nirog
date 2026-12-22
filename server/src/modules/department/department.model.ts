import type { Collection, ObjectId } from "mongodb";
import { connectToDatabase } from "../../db/mongo.js";

export interface DepartmentDocument {
  _id?: ObjectId;
  name: string;
  slug: string;
  description: string;
  icon: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DEPARTMENT_COLLECTION = "departments";

const database = await connectToDatabase();
export const departmentCollection: Collection<DepartmentDocument> =
  database.collection<DepartmentDocument>(DEPARTMENT_COLLECTION);

export async function ensureDepartmentIndexes(): Promise<void> {
  await departmentCollection.createIndex({ slug: 1 }, { unique: true });
}
