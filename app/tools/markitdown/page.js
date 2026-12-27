import { getToolBySlug } from "@/configs/tools.js";

const tool = getToolBySlug("markitdown");

export const metadata = { title: tool.title, description: tool.description };

export { default } from "./client.js";
