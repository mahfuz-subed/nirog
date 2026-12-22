import { ObjectId } from "mongodb";
import { connectToDatabase } from "../../db/mongo.js";
import { appointmentCollection } from "../appointment/appointment.model.js";
import { doctorCollection } from "../doctor/doctor.model.js";
import { transactionCollection } from "../payments/transaction.model.js";

const database = await connectToDatabase();
const userCollection = database.collection("user");

export interface MonthlyDoctorAnalytics {
  doctorId: ObjectId;
  month: string;
  totalRevenue: number;
  appointmentCount: number;
  averageRating: number | null;
}

export interface AdminAnalytics {
  totalUsers: number;
  totalRevenue: number;
  activeAppointments: number;
  topSpecialties: Array<{ department: string; appointmentCount: number }>;
}

export async function getAdminAnalytics(): Promise<AdminAnalytics> {
  const [totalUsers, revenueRows, activeAppointments, topSpecialties] =
    await Promise.all([
      userCollection.countDocuments(),
      transactionCollection
        .aggregate<{ totalRevenue: number }>([
          { $match: { paymentStatus: "Paid" } },
          { $group: { _id: null, totalRevenue: { $sum: "$amount" } } },
        ])
        .toArray(),
      appointmentCollection.countDocuments({
        status: { $in: ["Confirmed", "In-Progress"] },
      }),
      appointmentCollection
        .aggregate<{ department: string; appointmentCount: number }>([
          { $match: { status: { $in: ["Confirmed", "Completed", "In-Progress"] } } },
          {
            $lookup: {
              from: doctorCollection.collectionName,
              localField: "doctorId",
              foreignField: "_id",
              as: "doctor",
            },
          },
          { $unwind: "$doctor" },
          {
            $group: {
              _id: "$doctor.department",
              appointmentCount: { $sum: 1 },
            },
          },
          {
            $project: {
              _id: 0,
              department: "$_id",
              appointmentCount: 1,
            },
          },
          { $sort: { appointmentCount: -1 } },
          { $limit: 5 },
        ])
        .toArray(),
    ]);

  return {
    totalUsers,
    totalRevenue: revenueRows[0]?.totalRevenue ?? 0,
    activeAppointments,
    topSpecialties,
  };
}

export async function getOperatorAnalytics(
  doctorId: ObjectId,
): Promise<MonthlyDoctorAnalytics[]> {
  return appointmentCollection
    .aggregate<MonthlyDoctorAnalytics>([
      {
        $match: {
          doctorId,
          status: { $in: ["Confirmed", "Completed"] },
        },
      },
      {
        $group: {
          _id: {
            doctorId: "$doctorId",
            month: { $substr: ["$date", 0, 7] },
          },
          totalRevenue: { $sum: "$fee" },
          appointmentCount: { $sum: 1 },
          averageRating: { $avg: "$feedbackScore" },
        },
      },
      {
        $project: {
          _id: 0,
          doctorId: "$_id.doctorId",
          month: "$_id.month",
          totalRevenue: 1,
          appointmentCount: 1,
          averageRating: 1,
        },
      },
      { $sort: { month: 1 } },
    ])
    .toArray();
}
