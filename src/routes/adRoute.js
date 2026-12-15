import { Router } from "express";
import adController from "../controllers/adController.js";
import auth from "../middleware/auth.js";

const adRouter = Router()
adRouter.get("/ads" , adController.GetAds)
adRouter.get("/ads/:id" , adController.GetAd)
adRouter.post("/add" ,  adController.CreateAd)
adRouter.patch("/ads/:id" , auth.authUser , adController.UpdateAd)
adRouter.delete("/ads/:id" , auth.authUser , adController.DeleteAd)

export default adRouter
