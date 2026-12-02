import httpStatus from 'http-status';
import cors from 'cors'
import express, { Application, NextFunction, Request, Response } from 'express'
import cookieParser from 'cookie-parser'
import config from './config';
import { connectMongo } from './lib/mongo';
import { globalErrorHandler } from './middleware/globalErrorHandler';
import { notFound } from './middleware/notFound';
import { AuthRoute } from './modules/auth/auth.route';
import { DashboardRoutes } from './modules/dashboard/dashboard.route';
import { DoctorRoute } from './modules/doctor/doctor.route';
import { PatientRoute } from './modules/patient/patient.route';



const app: Application = express()

app.use(
    cors({
        origin: config.client_url,
        credentials: true,
    }),
)

// Enable URL-encoded form data parsing
app.use(express.urlencoded({ extended: true }))

// Middleware to parse JSON bodies
app.use(express.json())
app.use(cookieParser())

app.use(async (_req: Request, _res: Response, next: NextFunction) => {
  try {
    await connectMongo();
    next();
  } catch (err) {
    next(err);
  }
});

// Basic route
app.get('/', async (req: Request, res: Response) => {
    res.status(httpStatus.OK).json({
        success: true,
        message: 'Welcome to Doctor Tracker',
    })
})
app.use('/api/v1/auth', AuthRoute);
app.use('/api/v1/doctors', DoctorRoute);
app.use('/api/v1/patients', PatientRoute);
app.use('/api/v1/dashboard', DashboardRoutes);


app.use(globalErrorHandler)
app.use(notFound)

export default app
