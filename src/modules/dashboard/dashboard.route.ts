import { Router } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { auth } from "../../middleware/checkAuth";
import { Doctor } from "../../models/doctor";
import { Patient } from "../../models/patient";



const router = Router();

router.get(
    "/stats",
    auth(),
    catchAsync(async (_req, res) => {
        const [totalDoctors, patientStats, specializations, conditions] = await Promise.all([
            Doctor.countDocuments(),
            Patient.aggregate([
                {
                    $facet: {
                        totalCount: [{ $count: "count" }],
                        patientsPerDoctor: [
                            { $group: { _id: "$doctorId", count: { $sum: 1 } } },
                            {
                                $lookup: {
                                    from: "doctors",
                                    localField: "_id",
                                    foreignField: "_id",
                                    as: "doctor",
                                },
                            },
                            { $unwind: "$doctor" },
                            {
                                $project: {
                                    _id: 0,
                                    doctorId: "$_id",
                                    doctorName: "$doctor.name",
                                    specialization: "$doctor.specialization",
                                    patientCount: "$count",
                                },
                            },
                            { $sort: { patientCount: -1 } },
                        ],
                        dateStats: [
                            {
                                $group: {
                                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                                    patients: { $sum: 1 },
                                },
                            },
                            { $sort: { _id: 1 } },
                            { $limit: 14 },
                            { $project: { _id: 0, date: "$_id", patients: 1 } },
                        ],
                        conditionBreakdown: [
                            { $group: { _id: "$condition", count: { $sum: 1 } } },
                            { $sort: { count: -1 } },
                            { $limit: 6 },
                            { $project: { _id: 0, condition: "$_id", count: 1 } },
                        ],
                    },
                },
            ]),
            Doctor.distinct("specialization"),
            Patient.distinct("condition"),
        ]);

        const facets = patientStats[0];
        const totalPatients = facets.totalCount[0]?.count || 0;

        sendResponse(res, {
            statusCode: httpStatus.OK,
            success: true,
            message: "Dashboard statistics retrieved successfully",
            data: {
                summary: {
                    totalDoctors,
                    totalPatients,
                    avgPatientsPerDoctor:
                        totalDoctors > 0 ? Number((totalPatients / totalDoctors).toFixed(1)) : 0,
                },
                patientsPerDoctor: facets.patientsPerDoctor,
                dateStats: facets.dateStats,
                conditionBreakdown: facets.conditionBreakdown,
                filterOptions: { specializations, conditions },
            },
        });
    })
);

export const DashboardRoutes = router;