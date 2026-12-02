import { Router } from "express";
import { DoctorController } from "./doctor.controller";
import { auth } from "../../middleware/checkAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { createDoctorValidationSchema } from "./doctor.validation";

const router = Router();

router.get("/", auth(), DoctorController.getAllDoctors);
router.post("/", auth(), validateRequest(createDoctorValidationSchema), DoctorController.createDoctor);
router.get("/:id", auth(), DoctorController.getDoctorById);


export const DoctorRoute = router