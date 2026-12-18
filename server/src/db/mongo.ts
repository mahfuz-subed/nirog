import { MongoClient, type Db } from "mongodb";
import { env } from "../config/env.js";

const client = new MongoClient(env.mongoUri);

export async function connectToDatabase(): Promise<Db> {
  await client.connect();
  return client.db("nirogDB");
}

export async function closeDatabase(): Promise<void> {
  await client.close();
}
