import type { BlogPost } from "@/types/blog";

export const tarjeteroCrmWhatsapp: BlogPost = {
  "slug": "tarjetero-crm-whatsapp",
  "title": "Estoy construyendo Tarjetero: un CRM para WhatsApp que no pone en riesgo tu número",
  "summary": "Una extensión de Chrome que organiza tus clientes al lado de WhatsApp Web: etiquetas, etapas, notas y recordatorios. Nunca envía mensajes sola.",
  "date": "2026-12-27",
  "topics": [
    "producto"
  ],
  "cta": {
    "serviceId": "automation-pack",
    "title": "¿Vendes por WhatsApp y se te pierden clientes?",
    "body": "Te ayudo a ordenar el proceso, con Tarjetero o con lo que tu negocio necesite. Cuéntame cuántos chats manejas al día."
  },
  "takeaway": "Si vendes por WhatsApp, lo que te falta casi nunca es un bot: es saber en qué va cada cliente. Empieza por organizar, no por automatizar.",
  "body": [
    {
      "kind": "p",
      "text": "Muchos negocios pequeños venden por WhatsApp: academias, restaurantes, tiendas, profesionales. El problema no es responder, es **acordarse**: a quién se le envió la cotización, quién quedó de pagar el viernes, quién preguntó y nunca volvió."
    },
    {
      "kind": "p",
      "text": "Por eso estoy construyendo **Tarjetero** (nombre provisional): una extensión de Chrome que se abre en un panel al lado de WhatsApp Web."
    },
    {
      "kind": "h2",
      "text": "Qué hace"
    },
    {
      "kind": "ul",
      "items": [
        "Contactos con **etiquetas y etapas** (por ejemplo: interesado, cotizado, pagó).",
        "**Notas y recordatorios** por cliente.",
        "**Respuestas rápidas** para lo que escribes todos los días.",
        "**Importar y exportar** tus datos en CSV: son tuyos."
      ]
    },
    {
      "kind": "h2",
      "text": "Qué no hace, a propósito"
    },
    {
      "kind": "ul",
      "items": [
        "**No envía mensajes solo.** WhatsApp no permite automatizar envíos desde WhatsApp Web, y hacerlo arriesga que bloqueen tu número.",
        "**No usa la API de Meta**, así que no pagas por mensaje. Con la [regla nueva sobre asistentes de IA](/blog/whatsapp-api-asistentes-ia) y el cobro por respuesta, eso pesa.",
        "**No sube tus chats a ningún servidor.** Los datos del CRM viven en tu computador."
      ]
    },
    {
      "kind": "callout",
      "tone": "note",
      "title": "Estado actual",
      "text": "Está en pruebas y todavía no está a la venta. Si quieres probarlo cuando abra, escríbeme desde el formulario de servicios."
    },
    {
      "kind": "p",
      "text": "Nace de [Academy Manager](/projects/academy-manager), donde vi a academias deportivas usar WhatsApp como único sistema para inscripciones y pagos."
    }
  ]
};
