import type { BlogPost } from "@/types/blog";

export const mcpGobernadoDatos: BlogPost = {
  "slug": "mcp-gobernado-datos",
  "title": "Un MCP propio para que los agentes consulten los datos de una empresa sin riesgos",
  "summary": "Cómo reemplacé un MCP de terceros sin versión fija por uno propio: login corporativo, solo lectura, datos enmascarados y registro por usuario.",
  "date": "2026-12-12",
  "topics": [
    "agentic",
    "producto"
  ],
  "cta": {
    "serviceId": "ai-product-engineering",
    "title": "¿Tu equipo ya usa agentes con datos de la empresa?",
    "body": "Diseño el acceso gobernado: identidad, límites y auditoría, para que puedan usarlos con datos reales. Cuéntame qué herramientas usan."
  },
  "takeaway": "Un agente con acceso a datos es tan seguro como la herramienta que le das. Antes de conectarlo, define quién entra, qué puede leer y qué queda registrado.",
  "body": [
    {
      "kind": "p",
      "text": "En [Cheaf](/projects/cheaf-mcp), el equipo ya usaba agentes de IA para consultar la analítica, pero a través de un **MCP de terceros sin versión fija y con claves repartidas**. Una herramienta así puede cambiar de un día para otro, y una clave compartida no dice quién preguntó qué."
    },
    {
      "kind": "p",
      "text": "En diciembre construí un **MCP remoto propio** que conecta Claude, Claude Code y Cursor a la analítica de la empresa, con acceso gobernado."
    },
    {
      "kind": "h2",
      "text": "Las reglas que lo hacen seguro"
    },
    {
      "kind": "table",
      "head": [
        "Riesgo",
        "Cómo lo resolví"
      ],
      "rows": [
        [
          "Claves en el computador de cada persona",
          "Login con la cuenta corporativa: nadie maneja claves"
        ],
        [
          "No saber quién consultó qué",
          "Cada llamada queda registrada a nombre de quien la hizo"
        ],
        [
          "Un agente que modifica datos",
          "Solo lectura por defecto; las dos herramientas que escriben están apagadas"
        ],
        [
          "Datos personales en el modelo",
          "Correos enmascarados antes de llegar al modelo"
        ],
        [
          "Respuestas que llenan el contexto",
          "Límite automático de filas y tope de caracteres"
        ]
      ]
    },
    {
      "kind": "h2",
      "text": "Diseñar para un usuario que es un modelo"
    },
    {
      "kind": "p",
      "text": "La lección principal: **diseñar un MCP es diseño de producto**, y el usuario es un modelo que lee las descripciones al pie de la letra. Cada herramienta hace una sola cosa, tiene un nombre claro y devuelve un resultado acotado. Si la descripción es ambigua, el agente elige mal."
    },
    {
      "kind": "p",
      "text": "Ahora que [varias empresas se comprometieron con MCP como estándar](/blog/estandares-abiertos-agentes), este diseño sirve igual con el agente que venga después."
    },
    {
      "kind": "callout",
      "tone": "note",
      "title": "Confidencialidad",
      "text": "Este caso no incluye datos, nombres de tablas ni direcciones internas de la empresa."
    }
  ]
};
