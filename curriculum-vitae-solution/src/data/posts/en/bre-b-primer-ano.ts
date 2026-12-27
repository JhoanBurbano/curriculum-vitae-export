import type { BlogPost } from "@/types/blog";

export const breBPrimerAno: BlogPost = {
  "slug": "bre-b-primer-ano",
  "title": "Bre-B turns one: what it means for a business that charges in pesos",
  "summary": "Over 36 million people with a key and 245 connected institutions. Bre-B is no longer new: it's how your customer pays.",
  "date": "2026-12-11",
  "topics": [
    "fintech",
    "producto"
  ],
  "cta": {
    "serviceId": "fintech-integration",
    "title": "Taking Bre-B payments and reconciling them by hand?",
    "body": "I integrate payment and reconciliation into your system so the till balances on its own. Tell me how you charge today."
  },
  "takeaway": "If your business doesn't take Bre-B yet, or reconciles it by hand, that's this quarter's fix. And in December, confirm every payment in your bank before handing anything over.",
  "body": [
    {
      "kind": "p",
      "text": "Bre-B, the instant payment system run by Colombia's central bank, **started operating in October 2025**. A year later, according to El Tiempo, **over 36 million people** have at least one registered key and **245 institutions are connected**, up from about 25 that interoperated before."
    },
    {
      "kind": "p",
      "text": "The bank's governor, Leonardo Villar, gave another figure that explains who it's for: **76% of transactions are under 100,000 pesos** (roughly USD 25). Everyday payments: a lunch, a monthly fee, a delivery."
    },
    {
      "kind": "h2",
      "text": "What I saw in a real restaurant"
    },
    {
      "kind": "p",
      "text": "In the pilot of [Mesa Lista](/projects/mesa-lista), the POS I built for a lunch restaurant in Popayán, **68% of payments came in through Bre-B**. At that weight, Bre-B can't be \"another payment method\" jotted in a notebook: it has to enter the till as precisely as cash."
    },
    {
      "kind": "table",
      "head": [
        "If today you…",
        "The problem",
        "What to do"
      ],
      "rows": [
        [
          "Reconcile Bre-B by looking at your phone",
          "Errors and time at closing",
          "Record the payment in the POS when charging"
        ],
        [
          "Accept a screenshot as proof",
          "Fake screenshots",
          "Confirm in your bank app before handing over"
        ],
        [
          "Lump mixed payments into one line",
          "The till doesn't balance",
          "Record each method separately"
        ]
      ]
    },
    {
      "kind": "callout",
      "tone": "warning",
      "title": "December: more payments, more scams",
      "text": "Fraud with fake receipts rises in the holiday season. The rule is simple: a payment exists when you see it in your account, not when the customer shows you a screen."
    },
    {
      "kind": "h2",
      "text": "What Bre-B still doesn't solve"
    },
    {
      "kind": "p",
      "text": "Bre-B moves pesos inside Colombia. If your customer pays from abroad, the money still arrives the usual way, with intermediaries and currency conversion."
    }
  ],
  "sources": [
    {
      "label": "Banco de la República — Bre-B",
      "url": "https://www.banrep.gov.co/es/bre-b"
    },
    {
      "label": "El Tiempo — Bre-B hizo inmediatos los pagos en pesos (10 dic 2026)",
      "url": "https://www.eltiempo.com/economia/bre-b-hizo-inmediatos-los-pagos-en-pesos-pero-como-cobran-en-dolares-quienes-tienen-clientes-en-el-exterior-3608398"
    }
  ]
};
