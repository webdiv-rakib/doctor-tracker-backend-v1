import { z } from "zod";

export const createPatientValidationSchema = z.object({
    name: z.string().min(2, "Patient name is required"),
    age: z.coerce.number().int().min(0).max(130),
    gender: z.enum(["Male", "Female", "Other"]),
    phone: z.string().min(5, "Phone number is required"),
    condition: z.string().min(2, "Condition is required"),
    doctorId: z.string().min(1, "Doctor ID is required"),
});

export const updatePatientValidationSchema = z.object({
    name: z.string().min(2).optional(),
    age: z.coerce.number().int().min(0).max(130).optional(),
    gender: z.enum(["Male", "Female", "Other"]).optional(),
    phone: z.string().min(5).optional(),
    condition: z.string().min(2).optional(),
    doctorId: z.string().min(1).optional(),
});