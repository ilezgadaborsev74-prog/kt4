import { Router } from "express";
import authController from "../controllers/authController.js";
import auth from "../middleware/auth.js";

const userRouter = Router()

userRouter.post("/auth/register" , authController.register)
userRouter.post("/auth/login", authController.login )
userRouter.get("/profile" , auth.authUser , authController.getProfile)
userRouter.patch("/profile" , auth.authUser , authController.updateProfile)

export default userRouter
