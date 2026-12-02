import httpStatus from "http-status";
import mongoose from "mongoose";
import { AppError } from "../../utils/AppError";
import { IPatient, Patient } from "../../models/patient";
import { Doctor } from "../../models/doctor";


const createPatient = async (payload: Partial<IPatient>) => {
    const doctorId = String(payload.doctorId || "");
    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
        throw new AppError(httpStatus.BAD_REQUEST, "Invalid doctorId");
    }

    const doctorExists = await Doctor.exists({ _id: doctorId });
    if (!doctorExists) {
        throw new AppError(httpStatus.NOT_FOUND, "Assigned doctor not found");
    }

    const patient = await Patient.create(payload);
    return patient.populate("doctorId", "name specialization hospital");
};

const getAllPatients = async (query: Record<string, unknown>) => {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Math.min(50, Number(query.limit) || 10));
    const skip = (page - 1) * limit;

    const search = (query.search as string)?.trim();
    const condition = (query.condition as string)?.trim();
    const doctorId = (query.doctorId as string)?.trim();
    const startDate = query.startDate as string;
    const endDate = query.endDate as string;

    const filter: Record<string, any> = {};

    if (search) {
        const regex = new RegExp(search, "i");
        filter.$or = [{ name: regex }, { condition: regex }, { phone: regex }];
    }

    if (condition && condition !== "all") {
        filter.condition = condition;
    }

    if (doctorId && doctorId !== "all" && mongoose.Types.ObjectId.isValid(doctorId)) {
        filter.doctorId = doctorId;
    }

    if (startDate || endDate) {
        filter.createdAt = {};
        if (startDate) filter.createdAt.$gte = new Date(startDate);
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            filter.createdAt.$lte = end;
        }
    }

    const [patients, total] = await Promise.all([
        Patient.find(filter)
            .populate("doctorId", "name specialization hospital")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        Patient.countDocuments(filter),
    ]);

    return {
        data: patients,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
};

const updatePatient = async (id: string, payload: Partial<IPatient>) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError(httpStatus.BAD_REQUEST, "Invalid patient ID");
    }

    const updated = await Patient.findByIdAndUpdate(id, payload, {
        new: true,
        runValidators: true,
    }).populate("doctorId", "name specialization hospital");

    if (!updated) {
        throw new AppError(httpStatus.NOT_FOUND, "Patient not found");
    }

    return updated;
};

const deletePatient = async (id: string) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError(httpStatus.BAD_REQUEST, "Invalid patient ID");
    }

    const deleted = await Patient.findByIdAndDelete(id);
    if (!deleted) {
        throw new AppError(httpStatus.NOT_FOUND, "Patient not found");
    }

    return deleted;
};

export const PatientService = { createPatient, getAllPatients, updatePatient, deletePatient };