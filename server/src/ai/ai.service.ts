import dotenv from "dotenv";
dotenv.config();
import Groq from "groq-sdk";
import { functions, userFunctions } from "./ai.functions";
import { tools, userTools } from "./ai.tools";

const client = new Groq({ apiKey: process.env.GROQ_API_KEY! });

export const chat = async (prompt: keyof typeof functions) => {
  try {
    const result = await client.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [{ role: "user", content: prompt }],
      tools: tools,
    });
    const assistantMessage = result.choices[0].message;
    const tool = assistantMessage.tool_calls?.[0];
    if (tool) {
      const functionName = tool.function.name as keyof typeof functions;
      const data = await functions[functionName]();
      return data;
    } else {
      return assistantMessage.content;
    }
  } catch (error) {
    throw error;
  }
};

export const userChat = async (prompt: string) => {
  try {
    const result = await client.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [{ role: "user", content: prompt }],
      tools: userTools,
    });
    const assistantMessage = result.choices[0].message;
    const tool = assistantMessage.tool_calls?.[0];
    if (tool) {
      const functionName = tool.function.name as keyof typeof userFunctions;
      const data = await userFunctions[functionName]();
      return data;
    } else {
      return assistantMessage.content;
    }
  } catch (error) {
    throw error;
  }
};
