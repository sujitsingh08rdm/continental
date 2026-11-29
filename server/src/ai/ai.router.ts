import { Router } from "express";
import { chat } from "./ai.controller";
import { AuthMiddleware, isOwner } from "../middlewares/auth.middleware";

const AiRouter = Router();

AiRouter.post("/", AuthMiddleware, isOwner, chat);

export default AiRouter;
