import type { BlogPost } from "@/types/blog";

export const whatsappApiAsistentesIa: BlogPost = {
  "slug": "whatsapp-api-asistentes-ia",
  "title": "Meta removes general-purpose AI assistants from the WhatsApp Business API",
  "summary": "Since December 14, a general-purpose assistant can no longer run on the WhatsApp Business API. A customer-support bot still can.",
  "date": "2026-12-26",
  "topics": [
    "agentic",
    "producto"
  ],
  "cta": {
    "serviceId": "ai-workflows",
    "title": "Have a WhatsApp bot and not sure it fits the rule?",
    "body": "I review what it does today, narrow it to your business and tell you clearly what it will cost per month. Tell me how you use it."
  },
  "takeaway": "If your WhatsApp bot answers \"anything\", review it now: narrow it to your business (orders, bookings, support). And redo the numbers, because replies are billed since October.",
  "body": [
    {
      "kind": "p",
      "text": "Since **December 14, 2026**, Meta no longer allows third-party **general-purpose AI assistants** to run through the WhatsApp Business API. A Meta spokesperson put it plainly: general-purpose assistants are not allowed on that API."
    },
    {
      "kind": "p",
      "text": "What is still allowed is what most businesses need: **AI for specific functions**, such as customer support or answering product questions."
    },
    {
      "kind": "callout",
      "tone": "warning",
      "title": "What counts as \"general\"",
      "text": "Meta doesn't publish an exact definition. The practical line: a bot that chats about any topic is general; one that takes orders, books appointments or answers about your catalog is a business tool."
    },
    {
      "kind": "h2",
      "text": "The context: regulators are watching"
    },
    {
      "kind": "p",
      "text": "The rule didn't land quietly. The UK competition authority (CMA) opened an investigation on December 9 and is weighing measures that could restore access. Earlier, the European Commission opened proceedings in December 2025 and Brazil's authority ordered a suspension in January 2026. It may change, but today it's in force."
    },
    {
      "kind": "h2",
      "text": "The other change: replying is no longer free"
    },
    {
      "kind": "p",
      "text": "Since **October 1, 2026**, replies inside the 24-hour window are billed. Each number gets **1,000 free replies a month**, and chatbot replies count toward that allowance. Until September, replying inside that window cost nothing."
    },
    {
      "kind": "p",
      "text": "A small business answering 50 messages a day sends about 1,500 replies a month: already past the free allowance."
    },
    {
      "kind": "h2",
      "text": "What I'd do this week"
    },
    {
      "kind": "ol",
      "items": [
        "List what your bot does today. If it answers questions unrelated to your business, cut that.",
        "Count last month's replies and work out how far past the 1,000 allowance you'd go.",
        "Separate what needs the API (automatic notices, confirmations) from what can stay on WhatsApp Web, handled by a person.",
        "If you rely on a bot vendor, ask them in writing how they comply."
      ]
    },
    {
      "kind": "p",
      "text": "That's why I designed [Tarjetero](/blog/tarjetero-crm-whatsapp), a CRM that works on top of WhatsApp Web and never sends messages on its own: it doesn't go through the API or its per-message billing."
    },
    {
      "kind": "callout",
      "tone": "note",
      "title": "Secondary sources",
      "text": "This summary comes from trade press, not Meta's documentation. Before changing your operation, check the policies and prices on Meta for Developers."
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
