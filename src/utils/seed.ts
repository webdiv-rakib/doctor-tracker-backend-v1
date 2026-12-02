import httpStatus from "http-status";
import config from "../config";
import { AppError } from "./AppError";
import { User } from "../models/auth";
import { Doctor } from "../models/doctor";
import { Patient } from "../models/patient";


export const seedAdmin = async () => {
    try {
        const email = config.admin_email || "admin@doctortracker.com";
        const name = config.admin_name || "System Admin";
        const password = config.admin_password || "Password123!";

        if (!name || !email || !password) {
            throw new AppError(
                httpStatus.INTERNAL_SERVER_ERROR,
                "Admin Name, Email, Password Missing In Env File"
            );
        }

        const isAdminExists = await User.findOne({ email });
        if (isAdminExists) {
            console.log("Admin Already Exists");
            return;
        }

        // User model pre('save') hook hashes password automatically
        await User.create({
            name,
            email,
            password,
            role: "admin",
        });

        console.log(`Admin Created -> ${email} / ${password}`);
    } catch (error) {
        console.log("Error Seeding Admin:", error);
    }
};

export const seedSampleData = async () => {
    try {
        const doctorCount = await Doctor.countDocuments();
        if (doctorCount > 0) {
            console.log("Sample Doctors & Patients Already Exist");
            return;
        }

        const doctors = await Doctor.insertMany([
            {
                name: "Dr. Mahmudul Hasan",
                specialization: "Cardiology",
                hospital: "Square Hospital, Dhaka",
                phone: "01711-234567",
                email: "mahmudul@square.com",
            },
            {
                name: "Dr. Nusrat Jahan",
                specialization: "Neurology",
                hospital: "United Hospital, Dhaka",
                phone: "01812-345678",
                email: "nusrat@united.com",
            },
            {
                name: "Dr. Tanvir Ahmed",
                specialization: "Orthopedics",
                hospital: "Evercare Hospital, Dhaka",
                phone: "01913-456789",
                email: "tanvir@evercare.com",
            },
            {
                name: "Dr. Farhana Yasmin",
                specialization: "Pediatrics",
                hospital: "Popular Diagnostic, Dhanmondi",
                phone: "01614-567890",
                email: "farhana@popular.com",
            },
            {
                name: "Dr. Rezaul Karim",
                specialization: "Dermatology",
                hospital: "Ibn Sina Hospital, Dhaka",
                phone: "01515-678901",
                email: "rezaul@ibnsina.com",
            },
            {
                name: "Dr. Sabina Akter",
                specialization: "Gynecology",
                hospital: "Labaid Specialized Hospital",
                phone: "01716-789012",
                email: "sabina@labaid.com",
            },
        ]);

        const conditions = [
            "Hypertension",
            "Migraine",
            "Diabetes Type 2",
            "Viral Fever",
            "Arthritis",
            "Asthma",
        ];
        const genders: Array<"Male" | "Female"> = ["Male", "Female"];
        const patientNames = [
            "Ariful Islam", "Sadia Afrin", "Mehedi Hasan", "Jannatul Ferdous",
            "Rakibul Alam", "Sumaiya Akter", "Nayeem Hossain", "Tahmina Khatun",
            "Shakil Ahmed", "Mitu Begum", "Tariqul Islam", "Roksana Parvin",
            "Sabbir Hossain", "Nusrat Sultana", "Imran Khan", "Sharmin Akter",
            "Jahidul Islam", "Fariha Tabassum", "Monirul Islam", "Tania Rahman",
            "Ashraful Haque", "Mim Akter", "Sohel Rana", "Rumpa Das",
        ];

        const patientsPayload = patientNames.map((name, idx) => {
            const createdAt = new Date(Date.now() - (idx % 8) * 24 * 60 * 60 * 1000);
            const assignedDoctor = doctors[idx % doctors.length]!;
            return {
                name,
                age: 22 + (idx % 45),
                gender: genders[idx % 2],
                phone: `017${String(10000000 + idx * 12345).slice(0, 8)}`,
                condition: conditions[idx % conditions.length],
                doctorId: assignedDoctor._id,
                createdAt,
                updatedAt: createdAt,
            };
        });

        await Patient.insertMany(patientsPayload);
        console.log("Sample Doctors (6) & Patients (24) Seeded");
    } catch (error) {
        console.log("Error Seeding Sample Data:", error);
    }
};