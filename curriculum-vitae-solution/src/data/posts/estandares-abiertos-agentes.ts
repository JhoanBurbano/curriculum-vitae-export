import type { BlogPost } from "@/types/blog";

export const estandaresAbiertosAgentes: BlogPost = {
  "slug": "estandares-abiertos-agentes",
  "title": "OpenAI, Microsoft, NVIDIA y Notion firman por estándares abiertos de agentes",
  "summary": "Una carta del 7 de diciembre nombra cuatro estándares: MCP, AGENTS.md, Agent Skills y Agent Plugins. Para quien construye con agentes, es una señal de dónde apostar.",
  "date": "2026-12-27",
  "topics": [
    "agentic"
  ],
  "cta": {
    "serviceId": "ai-product-engineering",
    "title": "¿Quieres que los agentes usen tu producto o tus datos?",
    "body": "Diseño el MCP, sus límites y su registro para que un agente trabaje con tus datos sin riesgos. Cuéntame qué quieres conectar."
  },
  "takeaway": "Si vas a conectar tu producto a agentes, hazlo con MCP y documenta tu repo con AGENTS.md. Son las piezas que más empresas se comprometieron a soportar.",
  "body": [
    {
      "kind": "p",
      "text": "El **7 de diciembre de 2026**, OpenAI, Microsoft, NVIDIA y Notion publicaron una carta llamada **Interoperable Context**. Se comprometen a construir agentes sobre estándares abiertos y nombran cuatro: **MCP, AGENTS.md, Agent Skills y Agent Plugins**."
    },
    {
      "kind": "callout",
      "tone": "warning",
      "title": "Quién no firmó",
      "text": "Según la cobertura, Anthropic, Google y AWS no firmaron, aunque MCP nació en Anthropic. La carta tampoco menciona A2A, pese a que algunos medios lo reportaron."
    },
    {
      "kind": "h2",
      "text": "Qué es cada pieza"
    },
    {
      "kind": "table",
      "head": [
        "Estándar",
        "Para qué sirve"
      ],
      "rows": [
        [
          "MCP",
          "Conecta un agente con herramientas y datos externos"
        ],
        [
          "AGENTS.md",
          "Le explica a un agente cómo trabajar en un repositorio"
        ],
        [
          "Agent Skills",
          "Empaqueta instrucciones y recursos para una tarea"
        ],
        [
          "Agent Plugins",
          "Distribuye extensiones de agentes"
        ]
      ]
    },
    {
      "kind": "h2",
      "text": "MCP también cambió por dentro"
    },
    {
      "kind": "p",
      "text": "La revisión del **28 de julio de 2026** fue la más grande desde el lanzamiento: el protocolo pasó a ser **sin estado**. Ya no hay intercambio de inicio de sesión ni cabecera de sesión. Para quien despliega servidores MCP en plataformas serverless, eso simplifica mucho. La próxima versión apunta al **30 de marzo de 2027**, aunque el roadmap aclara que no es un compromiso firme."
    },
    {
      "kind": "h2",
      "text": "Lo que esto cambia en un producto"
    },
    {
      "kind": "p",
      "text": "Este mes construí un [MCP propio para los datos de una empresa](/blog/mcp-gobernado-datos). La carta confirma la apuesta: un MCP bien hecho sirve igual con Claude, con Cursor o con el agente que venga después. Lo que no resuelve ningún estándar es el gobierno: quién puede consultar qué, con qué límites y dejando qué registro. Esa parte sigue siendo diseño de producto."
    },
    {
      "kind": "callout",
      "tone": "note",
      "title": "Fuente secundaria",
      "text": "La cobertura viene de un blog técnico, no de la carta original. Para decisiones de arquitectura, lee la especificación en modelcontextprotocol.io."
    }
  ],
  "sources": [
    {
      "label": "DEV Community — AI agent standards in December 2026 (14 dic 2026)",
      "url": "https://dev.to/kanukkr/ai-agent-standards-in-december-2026-mcp-agent-skills-a2a-and-the-new-interoperable-context-3d2b"
    },
    {
      "label": "Model Context Protocol — sitio oficial",
      "url": "https://modelcontextprotocol.io"
    }
  ]
};
