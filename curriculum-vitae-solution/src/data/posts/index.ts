import type { BlogPost } from "@/types/blog";
import { agenticEnProduccion } from "./agentic-en-produccion";
import { expoSdk57NuevaArquitectura } from "./expo-sdk-57-nueva-arquitectura";
import { ios27AppIntents } from "./ios-27-app-intents";
import { compose111ComposeFirst } from "./compose-1-11-compose-first";
import { whatsappApiAsistentesIa } from "./whatsapp-api-asistentes-ia";
import { breBPrimerAno } from "./bre-b-primer-ano";
import { estandaresAbiertosAgentes } from "./estandares-abiertos-agentes";
import { expoSdk58 } from "./expo-sdk-58";
import { mesaListaPosSinInternet } from "./mesa-lista-pos-sin-internet";
import { tatamiPassNacionalItf } from "./tatami-pass-nacional-itf";
import { tarjeteroCrmWhatsapp } from "./tarjetero-crm-whatsapp";
import { mcpGobernadoDatos } from "./mcp-gobernado-datos";

/**
 * Registro de posts. Para publicar uno nuevo: crea el módulo en esta carpeta y
 * añádelo aquí. El orden no importa — `getAllPosts()` ordena por fecha.
 */
export const posts: BlogPost[] = [
  agenticEnProduccion,
  expoSdk57NuevaArquitectura,
  ios27AppIntents,
  compose111ComposeFirst,
  whatsappApiAsistentesIa,
  breBPrimerAno,
  estandaresAbiertosAgentes,
  expoSdk58,
  mesaListaPosSinInternet,
  tatamiPassNacionalItf,
  tarjeteroCrmWhatsapp,
  mcpGobernadoDatos,
];
