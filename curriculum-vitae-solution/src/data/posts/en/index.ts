import type { BlogPost } from "@/types/blog";
import { agenticEnProduccion } from "./agentic-en-produccion";
import { expoSdk57NuevaArquitectura } from "./expo-sdk-57-nueva-arquitectura";
import { ios27AppIntents } from "./ios-27-app-intents";
import { compose111ComposeFirst } from "./compose-1-11-compose-first";

/**
 * English post registry. Same order and slugs as `../index.ts`; when you
 * publish a new post, add its English version here too.
 */
export const postsEn: BlogPost[] = [
  agenticEnProduccion,
  expoSdk57NuevaArquitectura,
  ios27AppIntents,
  compose111ComposeFirst,
];
