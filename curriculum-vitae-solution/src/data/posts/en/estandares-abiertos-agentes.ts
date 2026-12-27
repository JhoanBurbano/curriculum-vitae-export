import type { BlogPost } from "@/types/blog";

export const estandaresAbiertosAgentes: BlogPost = {
  "slug": "estandares-abiertos-agentes",
  "title": "OpenAI, Microsoft, NVIDIA and Notion sign on to open agent standards",
  "summary": "A December 7 letter names four standards: MCP, AGENTS.md, Agent Skills and Agent Plugins. If you build with agents, it's a signal of where to bet.",
  "date": "2026-12-27",
  "topics": [
    "agentic"
  ],
  "cta": {
    "serviceId": "ai-product-engineering",
    "title": "Want agents to use your product or your data?",
    "body": "I design the MCP, its limits and its audit log so an agent can work with your data safely. Tell me what you want to connect."
  },
  "takeaway": "If you're connecting your product to agents, do it with MCP and document your repo with AGENTS.md. They're the pieces the most companies committed to support.",
  "body": [
    {
      "kind": "p",
      "text": "On **December 7, 2026**, OpenAI, Microsoft, NVIDIA and Notion published a letter called **Interoperable Context**. They commit to building agents on open standards and name four: **MCP, AGENTS.md, Agent Skills and Agent Plugins**."
    },
    {
      "kind": "callout",
      "tone": "warning",
      "title": "Who didn't sign",
      "text": "According to coverage, Anthropic, Google and AWS didn't sign, even though MCP was born at Anthropic. The letter also doesn't mention A2A, despite some outlets reporting it did."
    },
    {
      "kind": "h2",
      "text": "What each piece is"
    },
    {
      "kind": "table",
      "head": [
        "Standard",
        "What it's for"
      ],
      "rows": [
        [
          "MCP",
          "Connects an agent to external tools and data"
        ],
        [
          "AGENTS.md",
          "Tells an agent how to work in a repository"
        ],
        [
          "Agent Skills",
          "Packages instructions and resources for a task"
        ],
        [
          "Agent Plugins",
          "Distributes agent extensions"
        ]
      ]
    },
    {
      "kind": "h2",
      "text": "MCP also changed under the hood"
    },
    {
      "kind": "p",
      "text": "The **July 28, 2026** revision was the largest since launch: the protocol became **stateless**. There's no more initialization handshake or session header. For anyone deploying MCP servers on serverless platforms, that simplifies a lot. The next version targets **March 30, 2027**, though the roadmap says it isn't a firm commitment."
    },
    {
      "kind": "h2",
      "text": "What this changes in a product"
    },
    {
      "kind": "p",
      "text": "This month I built [a company's own MCP for its data](/blog/mcp-gobernado-datos). The letter confirms the bet: a well-built MCP works the same with Claude, with Cursor or with whatever agent comes next. What no standard solves is governance: who can query what, with which limits, leaving which record. That part is still product design."
    },
    {
      "kind": "callout",
      "tone": "note",
      "title": "Secondary source",
      "text": "The coverage comes from a technical blog, not the original letter. For architecture decisions, read the specification at modelcontextprotocol.io."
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
