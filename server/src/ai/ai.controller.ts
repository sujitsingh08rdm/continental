import { Request, Response } from "express";
import * as AiService from "./ai.service";

export const chat = async (req: Request, res: Response) => {
  const { prompt } = req.body;
  const chatRes = await AiService.chat(prompt);

  res.json(chatRes);
};

export const userChat = async (req: Request, res: Response) => {
  const { prompt } = req.body;
  const chatRes = await AiService.userChat(prompt);

  res.json(chatRes);
};
