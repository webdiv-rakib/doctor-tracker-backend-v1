// patient.controller.ts
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { PatientService } from "./patient.service";

const createPatient = catchAsync(async (req, res) => {
    const result = await PatientService.createPatient(req.body);
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Patient added successfully",
        data: result,
    });
});

const getAllPatients = catchAsync(async (req, res) => {
    const result = await PatientService.getAllPatients(req.query);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Patients retrieved successfully",
        meta: result.meta,
        data: result.data,
    });
});

const updatePatient = catchAsync(async (req, res) => {
    const result = await PatientService.updatePatient(req.params.id as string, req.body);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Patient updated successfully",
        data: result,
    });
});

const deletePatient = catchAsync(async (req, res) => {
    await PatientService.deletePatient(req.params.id as string);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Patient deleted successfully",
        data: null
    });
});

export const PatientController = { createPatient, getAllPatients, updatePatient, deletePatient };