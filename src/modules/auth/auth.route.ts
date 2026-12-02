import { Router } from "express";
import { AuthController } from "./auth.controller";
import { validateRequest } from "../../middleware/validateRequest";
import { loginValidationSchema } from "./auth.validation";
import { auth } from "../../middleware/checkAuth";

const router = Router();

router.post("/login", validateRequest(loginValidationSchema), AuthController.login);
router.post("/logout", AuthController.logout);
router.get("/me", auth(), AuthController.getMe);

export const AuthRoute = router