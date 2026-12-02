import { Router } from "express";
import { PatientController } from "./patient.controller";
import { auth } from "../../middleware/checkAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { createPatientValidationSchema, updatePatientValidationSchema } from "./patient.validation";

const router = Router();

router.get("/", auth(), PatientController.getAllPatients);
router.post("/", auth(), validateRequest(createPatientValidationSchema), PatientController.createPatient);
router.patch("/:id", auth(), validateRequest(updatePatientValidationSchema), PatientController.updatePatient);
router.delete("/:id", auth(), PatientController.deletePatient);

export const PatientRoute = router