import type { BlogPost } from "@/types/blog";

export const tarjeteroCrmWhatsapp: BlogPost = {
  "slug": "tarjetero-crm-whatsapp",
  "title": "I'm building Tarjetero: a WhatsApp CRM that doesn't put your number at risk",
  "summary": "A Chrome extension that organizes your customers next to WhatsApp Web: tags, stages, notes and reminders. It never sends messages on its own.",
  "date": "2026-12-27",
  "topics": [
    "producto"
  ],
  "cta": {
    "serviceId": "automation-pack",
    "title": "Selling on WhatsApp and losing track of customers?",
    "body": "I help you put the process in order, with Tarjetero or whatever your business needs. Tell me how many chats you handle a day."
  },
  "takeaway": "If you sell on WhatsApp, what you're missing is almost never a bot: it's knowing where each customer stands. Start by organizing, not automating.",
  "body": [
    {
      "kind": "p",
      "text": "Many small businesses sell on WhatsApp: academies, restaurants, shops, freelancers. The problem isn't replying, it's **remembering**: who got the quote, who promised to pay on Friday, who asked and never came back."
    },
    {
      "kind": "p",
      "text": "That's why I'm building **Tarjetero** (working name): a Chrome extension that opens in a side panel next to WhatsApp Web."
    },
    {
      "kind": "h2",
      "text": "What it does"
    },
    {
      "kind": "ul",
      "items": [
        "Contacts with **tags and stages** (for example: interested, quoted, paid).",
        "**Notes and reminders** per customer.",
        "**Quick replies** for what you type every day.",
        "**Import and export** your data as CSV: it's yours."
      ]
    },
    {
      "kind": "h2",
      "text": "What it doesn't do, on purpose"
    },
    {
      "kind": "ul",
      "items": [
        "**It doesn't send messages on its own.** WhatsApp doesn't allow automated sending from WhatsApp Web, and doing it risks getting your number banned.",
        "**It doesn't use Meta's API**, so you don't pay per message. With the [new rule on AI assistants](/blog/whatsapp-api-asistentes-ia) and per-reply billing, that matters.",
        "**It doesn't upload your chats anywhere.** The CRM data lives on your computer."
      ]
    },
    {
      "kind": "callout",
      "tone": "note",
      "title": "Current status",
      "text": "It's in testing and not on sale yet. If you want to try it when it opens, write to me through the services form."
    },
    {
      "kind": "p",
      "text": "It grew out of [Academy Manager](/projects/academy-manager), where I saw sports academies use WhatsApp as their only system for sign-ups and payments."
    }
  ]
};
