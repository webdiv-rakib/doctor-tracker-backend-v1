import mongoose, { Document, Schema, Types } from "mongoose";

export interface IPatient extends Document {
    name: string;
    age: number;
    gender: "Male" | "Female" | "Other";
    phone: string;
    condition: string;
    doctorId: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const patientSchema = new Schema<IPatient>(
    {
        name: { type: String, required: true, trim: true },
        age: { type: Number, required: true, min: 0, max: 130 },
        gender: { type: String, enum: ["Male", "Female", "Other"], required: true },
        phone: { type: String, required: true, trim: true },
        condition: { type: String, required: true, trim: true },
        doctorId: { type: Schema.Types.ObjectId, ref: "Doctor", required: true },
    },
    { timestamps: true }
);

patientSchema.index({ doctorId: 1, createdAt: -1 });
patientSchema.index({ condition: 1, createdAt: -1 });
patientSchema.index({ createdAt: -1 });
patientSchema.index({ name: "text", condition: "text", phone: "text" });

export const Patient = mongoose.model<IPatient>("Patient", patientSchema);