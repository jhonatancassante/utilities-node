import { getToolBySlug } from "@/configs/tools.ts";

const tool = getToolBySlug("markitdown")!;

export const metadata = { title: tool.title, description: tool.description };

export { default } from "./client.tsx";
