import { z } from "zod";

export const createDoctorValidationSchema = z.object({
  name: z.string().min(2, "Doctor name is required"),
  specialization: z.string().min(2, "Specialization is required"),
  hospital: z.string().min(2, "Hospital is required"),
  phone: z.string().min(5, "Phone number is required"),
  email: z.string().email("Valid email is required"),
});