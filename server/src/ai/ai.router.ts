import { Router } from "express";
import { chat, userChat } from "./ai.controller";
import { AuthMiddleware, isOwner } from "../middlewares/auth.middleware";

const AiRouter = Router();

AiRouter.post("/", AuthMiddleware, isOwner, chat);
AiRouter.post("/user", AuthMiddleware, userChat);

export default AiRouter;
