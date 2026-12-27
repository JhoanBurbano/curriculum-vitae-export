import type { BlogPost } from "@/types/blog";

export const mesaListaPosSinInternet: BlogPost = {
  "slug": "mesa-lista-pos-sin-internet",
  "title": "Mesa Lista: a restaurant POS that keeps selling without internet",
  "summary": "Since October it has run a lunch restaurant in Popayán, Colombia: 30 to 38 orders a day, tickets ready in 11 minutes and a till that balances to the peso.",
  "date": "2026-12-27",
  "topics": [
    "producto",
    "fintech"
  ],
  "cta": {
    "serviceId": "product-engineering-mvp",
    "title": "Does your business have a process that breaks at peak time?",
    "body": "I design and build the system that holds it up, measured from day one. Tell me how it runs today."
  },
  "takeaway": "If your business sells almost everything in a few hours, the system can't depend on the internet. The first thing to design is the worst day, not the best.",
  "body": [
    {
      "kind": "p",
      "text": "A lunch restaurant sells almost everything in two hours. If the system depends on the internet, a printer or a new PC, it fails exactly when it matters most, and the place goes back to paper."
    },
    {
      "kind": "p",
      "text": "[Mesa Lista](/projects/mesa-lista) is the POS I built for that scenario. It runs **inside the restaurant** and uses what's already there: the tablet or PC, the waiters' phones and the kitchen TV. It's **in production at Donde Blanca, in Popayán, since October 3, 2026**, with a client paying for monthly support."
    },
    {
      "kind": "h2",
      "text": "The pilot numbers"
    },
    {
      "kind": "table",
      "head": [
        "Measure",
        "Result"
      ],
      "rows": [
        [
          "Orders closed per service day",
          "30 to 38"
        ],
        [
          "Kitchen ticket ready (median)",
          "11 min"
        ],
        [
          "Taking an order (median)",
          "20 s"
        ],
        [
          "Payments via Bre-B",
          "68%"
        ],
        [
          "Difference at till closing",
          "$0"
        ]
      ]
    },
    {
      "kind": "h2",
      "text": "Three decisions that made it work"
    },
    {
      "kind": "ul",
      "items": [
        "**Local first, cloud second.** The server lives in the restaurant with SQLite and syncs when there's internet. If the network drops, service goes on.",
        "**Zero new hardware.** TVs pair with a QR code; nobody types addresses or codes.",
        "**Measure from day one.** Every screen logs events. That's how I found 90% came from the admin PIN, so the first fix was per-waiter login."
      ]
    },
    {
      "kind": "p",
      "text": "The lesson I keep: **removing steps nobody used** (notes, tip, reason) was worth more than adding features."
    }
  ]
};
