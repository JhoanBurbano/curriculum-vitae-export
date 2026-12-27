import type { BlogPost } from "@/types/blog";

export const whatsappApiAsistentesIa: BlogPost = {
  "slug": "whatsapp-api-asistentes-ia",
  "title": "Meta saca a los asistentes de IA generales de la API de WhatsApp Business",
  "summary": "Desde el 14 de diciembre, un asistente de propósito general ya no puede operar por la API de WhatsApp Business. Un bot de atención al cliente sí.",
  "date": "2026-12-27",
  "topics": [
    "agentic",
    "producto"
  ],
  "cta": {
    "serviceId": "ai-workflows",
    "title": "¿Tienes un bot de WhatsApp y no sabes si queda dentro de la regla?",
    "body": "Reviso qué hace hoy, lo acoto a tu negocio y te dejo claro cuánto te va a costar por mes. Cuéntame cómo lo usas."
  },
  "takeaway": "Si tu bot de WhatsApp responde «de todo», revísalo ya: acótalo a tu negocio (pedidos, citas, soporte). Y vuelve a hacer las cuentas, porque desde octubre las respuestas también se cobran.",
  "body": [
    {
      "kind": "p",
      "text": "Desde el **14 de diciembre de 2026**, Meta no permite que **asistentes de IA de propósito general** de terceros operen a través de la API de WhatsApp Business. Un vocero de Meta lo dijo así: los asistentes generales no están permitidos en esa API."
    },
    {
      "kind": "p",
      "text": "Lo que sigue permitido es lo que la mayoría de negocios necesita: **IA para funciones concretas**, como atención al cliente o resolver dudas de un producto."
    },
    {
      "kind": "callout",
      "tone": "warning",
      "title": "Qué cuenta como «general»",
      "text": "Meta no publica una definición exacta. La línea práctica: un bot que conversa de cualquier tema es general; uno que toma pedidos, agenda citas o responde sobre tu catálogo es una herramienta de negocio."
    },
    {
      "kind": "h2",
      "text": "El contexto: reguladores encima"
    },
    {
      "kind": "p",
      "text": "La regla no llegó sin pelea. La autoridad de competencia del Reino Unido (CMA) abrió una investigación el 9 de diciembre y evalúa medidas que podrían devolver el acceso. Antes, la Comisión Europea abrió un proceso en diciembre de 2025 y la autoridad de Brasil ordenó suspender la regla en enero de 2026. Puede cambiar, pero hoy está vigente."
    },
    {
      "kind": "h2",
      "text": "El otro cambio: responder ya no es gratis"
    },
    {
      "kind": "p",
      "text": "Desde el **1 de octubre de 2026**, las respuestas dentro de la ventana de 24 horas se cobran. Cada número tiene **1.000 respuestas gratis al mes** y las de un chatbot cuentan contra ese cupo. Hasta septiembre, responder dentro de esa ventana no costaba nada."
    },
    {
      "kind": "p",
      "text": "Para un negocio pequeño que responde 50 mensajes al día, eso son unas 1.500 respuestas al mes: ya pasa el cupo gratis."
    },
    {
      "kind": "h2",
      "text": "Qué haría yo esta semana"
    },
    {
      "kind": "ol",
      "items": [
        "Lista qué hace tu bot hoy. Si responde preguntas que no tienen que ver con tu negocio, recórtalo.",
        "Cuenta tus respuestas del último mes y calcula cuánto pasarías del cupo de 1.000.",
        "Separa lo que necesita la API (avisos automáticos, confirmaciones) de lo que puede quedarse en WhatsApp Web atendido por una persona.",
        "Si dependes de un proveedor de bots, pregúntale por escrito cómo cumple la regla."
      ]
    },
    {
      "kind": "p",
      "text": "Por eso diseñé [Tarjetero](/blog/tarjetero-crm-whatsapp), un CRM que trabaja sobre WhatsApp Web y nunca envía mensajes solo: no pasa por la API ni por su cobro por mensaje."
    },
    {
      "kind": "callout",
      "tone": "note",
      "title": "Fuentes secundarias",
      "text": "Este resumen viene de prensa especializada, no de la documentación de Meta. Antes de cambiar tu operación, revisa las políticas y precios en Meta for Developers."
    }
  ],
  "sources": [
    {
      "label": "Communicate Online — Meta blocks third-party AI assistants from WhatsApp Business API (26 dic 2026)",
      "url": "https://communicateonline.me/news/meta-blocks-third-party-ai-assistants-from-whatsapp-business-api/"
    },
    {
      "label": "AMWhiz — WhatsApp API changes, December 2026",
      "url": "https://www.amwhiz.com/blog/whatsapp-api-changes-december-2026"
    }
  ]
};
