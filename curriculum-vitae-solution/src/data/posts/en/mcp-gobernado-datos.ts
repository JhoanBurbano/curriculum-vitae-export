import type { BlogPost } from "@/types/blog";

export const mcpGobernadoDatos: BlogPost = {
  "slug": "mcp-gobernado-datos",
  "title": "A company's own MCP so agents can query its data safely",
  "summary": "How I replaced an unpinned third-party MCP with an in-house one: corporate login, read-only, masked data and a per-user audit log.",
  "date": "2026-12-12",
  "topics": [
    "agentic",
    "producto"
  ],
  "cta": {
    "serviceId": "ai-product-engineering",
    "title": "Does your team already use agents with company data?",
    "body": "I design governed access: identity, limits and auditing, so they can use agents with real data. Tell me which tools you use."
  },
  "takeaway": "An agent with data access is only as safe as the tool you give it. Before connecting it, define who gets in, what it can read and what gets logged.",
  "body": [
    {
      "kind": "p",
      "text": "At [Cheaf](/projects/cheaf-mcp), the team already used AI agents to query analytics, but through a **third-party MCP with no pinned version and shared keys**. A tool like that can change overnight, and a shared key doesn't tell you who asked what."
    },
    {
      "kind": "p",
      "text": "In December I built an **in-house remote MCP** that connects Claude, Claude Code and Cursor to the company's analytics, with governed access."
    },
    {
      "kind": "h2",
      "text": "The rules that make it safe"
    },
    {
      "kind": "table",
      "head": [
        "Risk",
        "How I solved it"
      ],
      "rows": [
        [
          "Keys on each person's computer",
          "Corporate account login: nobody handles keys"
        ],
        [
          "Not knowing who queried what",
          "Every call is logged under the person who made it"
        ],
        [
          "An agent that changes data",
          "Read-only by default; the two write tools are switched off"
        ],
        [
          "Personal data reaching the model",
          "Emails masked before they reach the model"
        ],
        [
          "Responses that flood the context",
          "Automatic row limit and character cap"
        ]
      ]
    },
    {
      "kind": "h2",
      "text": "Designing for a user that is a model"
    },
    {
      "kind": "p",
      "text": "The main lesson: **designing an MCP is product design**, and the user is a model that reads descriptions literally. Each tool does one thing, has a clear name and returns a bounded result. If the description is ambiguous, the agent picks wrong."
    },
    {
      "kind": "p",
      "text": "Now that [several companies have committed to MCP as a standard](/blog/estandares-abiertos-agentes), this design works just as well with whatever agent comes next."
    },
    {
      "kind": "callout",
      "tone": "note",
      "title": "Confidentiality",
      "text": "This case includes no data, table names or internal addresses from the company."
    }
  ]
};
