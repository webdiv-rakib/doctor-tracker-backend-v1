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
// Basic root route: renders a clean API landing page in browsers & JSON for API clients
app.get('/', (req: Request, res: Response) => {
  const acceptsHtml = req.headers.accept?.includes('text/html');

  if (!acceptsHtml) {
    return res.status(httpStatus.OK).json({
      success: true,
      message: 'Welcome to Doctor Tracker API',
      version: '1.0.0',
      status: 'Operational',
      timestamp: new Date().toISOString(),
      endpoints: {
        auth: '/api/v1/auth',
        doctors: '/api/v1/doctors',
        patients: '/api/v1/patients',
        dashboard: '/api/v1/dashboard',
      },
    });
  }

  res.status(httpStatus.OK).send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Doctor Tracker API — System Status</title>
        <style>
          :root {
            --bg: #090d16;
            --card: #111827;
            --border: #1f2937;
            --primary: #0ea5e9;
            --accent: #10b981;
            --text: #f9fafb;
            --muted: #9ca3af;
          }
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: radial-gradient(circle at top, #0f172a 0%, var(--bg) 70%);
            color: var(--text);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
          }
          .container {
            width: 100%;
            max-width: 680px;
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 36px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          }
          .header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 12px;
            margin-bottom: 20px;
          }
          .title-wrap {
            display: flex;
            align-items: center;
            gap: 12px;
          }
          .icon {
            width: 44px;
            height: 44px;
            border-radius: 12px;
            background: rgba(14, 165, 233, 0.15);
            border: 1px solid rgba(14, 165, 233, 0.35);
            display: grid;
            place-items: center;
            font-size: 22px;
          }
          h1 {
            font-size: 1.5rem;
            font-weight: 700;
            letter-spacing: -0.02em;
          }
          .badge {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 6px 14px;
            border-radius: 999px;
            font-size: 0.82rem;
            font-weight: 600;
            background: rgba(16, 185, 129, 0.12);
            color: var(--accent);
            border: 1px solid rgba(16, 185, 129, 0.3);
          }
          .dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--accent);
            box-shadow: 0 0 8px var(--accent);
          }
          .desc {
            color: var(--muted);
            font-size: 0.95rem;
            line-height: 1.6;
            margin-bottom: 28px;
          }
          .section-title {
            font-size: 0.78rem;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: var(--muted);
            margin-bottom: 12px;
            font-weight: 600;
          }
          .endpoints {
            display: grid;
            gap: 10px;
            margin-bottom: 28px;
          }
          .endpoint {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px 16px;
            background: rgba(17, 24, 39, 0.65);
            border: 1px solid var(--border);
            border-radius: 10px;
            font-size: 0.9rem;
          }
          .route {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            color: var(--primary);
            font-weight: 600;
          }
          .label {
            color: var(--muted);
            font-size: 0.85rem;
          }
          .footer {
            border-top: 1px solid var(--border);
            padding-top: 18px;
            display: flex;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 8px;
            font-size: 0.82rem;
            color: var(--muted);
          }
        </style>
      </head>
      <body>
        <main class="container">
          <div class="header">
            <div class="title-wrap">
              <div class="icon">🩺</div>
              <div>
                <h1>Doctor Tracker API</h1>
              </div>
            </div>
            <span class="badge"><span class="dot"></span> All Systems Operational</span>
          </div>

          <p class="desc">
            RESTful backend service for managing doctors, patient records, clinical analytics, and role-based authentication.
          </p>

          <div class="section-title">Available API Modules (v1)</div>
          <div class="endpoints">
            <div class="endpoint">
              <span class="route">/api/v1/auth</span>
              <span class="label">Login, Logout & Current User Profile</span>
            </div>
            <div class="endpoint">
              <span class="route">/api/v1/doctors</span>
              <span class="label">Doctor Directory & Specialist Records</span>
            </div>
            <div class="endpoint">
              <span class="route">/api/v1/patients</span>
              <span class="label">Patient Registration, Updates & Tracking</span>
            </div>
            <div class="endpoint">
              <span class="route">/api/v1/dashboard</span>
              <span class="label">Aggregated Metrics & Clinical Overview</span>
            </div>
          </div>

          <div class="footer">
            <span>Version 1.0.0 • Express + MongoDB</span>
            <span>Server Time: ${new Date().toUTCString()}</span>
          </div>
        </main>
      </body>
    </html>
  `);
});
app.use('/api/v1/auth', AuthRoute);
app.use('/api/v1/doctors', DoctorRoute);
app.use('/api/v1/patients', PatientRoute);
app.use('/api/v1/dashboard', DashboardRoutes);


app.use(globalErrorHandler)
app.use(notFound)

export default app
