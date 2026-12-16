
import { Router } from "express";
import {
  registerController,
  loginController,
  meController,
  logoutController,
} from "./auth.controller.js";

const authRouter = Router();

authRouter.post("/register", registerController);
authRouter.post("/login", loginController);
authRouter.get("/me", meController);
authRouter.post("/logout", logoutController);

export default authRouter;
