import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { DoctorService } from "./doctor.service";

const createDoctor = catchAsync(async (req, res) => {
    const result = await DoctorService.createDoctor(req.body);
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Doctor created successfully",
        data: result,
    });
});

const getAllDoctors = catchAsync(async (req, res) => {
    const result = await DoctorService.getAllDoctors(req.query);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Doctors retrieved successfully",
        meta: result.meta,
        data: result.data,
    });
});

const getDoctorById = catchAsync(async (req, res) => {
    const result = await DoctorService.getDoctorById(req.params.id as string);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Doctor details retrieved successfully",
        data: result,
    });
});

export const DoctorController = { createDoctor, getAllDoctors, getDoctorById };