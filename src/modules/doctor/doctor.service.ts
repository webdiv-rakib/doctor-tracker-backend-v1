import httpStatus from "http-status";
import mongoose from "mongoose";
import { AppError } from "../../utils/AppError";
import { Doctor, IDoctor } from "../../models/doctor";
import { Patient } from "../../models/patient";


const createDoctor = async (payload: Partial<IDoctor>) => {
    const existing = await Doctor.findOne({ email: payload.email });
    if (existing) {
        throw new AppError(httpStatus.CONFLICT, "Doctor with this email already exists");
    }
    return Doctor.create(payload);
};

const getAllDoctors = async (query: Record<string, unknown>) => {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Math.min(50, Number(query.limit) || 10));
    const skip = (page - 1) * limit;

    const search = (query.search as string)?.trim();
    const specialization = (query.specialization as string)?.trim();
    const startDate = query.startDate as string;
    const endDate = query.endDate as string;

    const matchStage: Record<string, any> = {};

    if (search) {
        const regex = new RegExp(search, "i");
        matchStage.$or = [
            { name: regex },
            { specialization: regex },
            { hospital: regex },
            { email: regex },
            { phone: regex },
        ];
    }

    if (specialization && specialization !== "all") {
        matchStage.specialization = specialization;
    }

    if (startDate || endDate) {
        matchStage.createdAt = {};
        if (startDate) matchStage.createdAt.$gte = new Date(startDate);
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            matchStage.createdAt.$lte = end;
        }
    }

    const [result] = await Doctor.aggregate([
        { $match: matchStage },
        { $sort: { createdAt: -1 } },
        {
            $facet: {
                metadata: [{ $count: "total" }],
                doctors: [
                    { $skip: skip },
                    { $limit: limit },
                    {
                        $lookup: {
                            from: "patients",
                            localField: "_id",
                            foreignField: "doctorId",
                            as: "patients",
                        },
                    },
                    { $addFields: { patientCount: { $size: "$patients" } } },
                    { $project: { patients: 0 } },
                ],
            },
        },
    ]);

    const total = result.metadata[0]?.total || 0;

    return {
        data: result.doctors,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
};

const getDoctorById = async (id: string) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError(httpStatus.BAD_REQUEST, "Invalid doctor ID");
    }

    const [doctor, patients] = await Promise.all([
        Doctor.findById(id).lean(),
        Patient.find({ doctorId: id }).sort({ createdAt: -1 }).lean(),
    ]);

    if (!doctor) {
        throw new AppError(httpStatus.NOT_FOUND, "Doctor not found");
    }

    return { ...doctor, patients };
};

export const DoctorService = { createDoctor, getAllDoctors, getDoctorById };