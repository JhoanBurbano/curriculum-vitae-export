import type { BlogPost } from "@/types/blog";

export const tatamiPassNacionalItf: BlogPost = {
  "slug": "tatami-pass-nacional-itf",
  "title": "Tatami Pass: 309 signed-QR credentials at Colombia's national ITF Taekwon-Do championship",
  "summary": "Accreditation at a national championship used to be paper and memory. In November, in Popayán, every gate validated signed credentials even with no network.",
  "date": "2026-12-27",
  "topics": [
    "producto"
  ],
  "cta": {
    "serviceId": "product-engineering-mvp",
    "title": "Run events where the entrance is a bottleneck?",
    "body": "I build accreditation and access control that works with or without a network. Tell me how big your event is."
  },
  "takeaway": "At an event, offline mode isn't an extra: it's the product. If your system needs internet at the gate, you already have a point of failure.",
  "body": [
    {
      "kind": "p",
      "text": "At national Taekwon-Do championships, accreditation used paper badges, Excel lists per delegation and volunteers recognizing people by sight. The result: **30 to 40 minute queues on day one** and no traceability."
    },
    {
      "kind": "p",
      "text": "[Tatami Pass](/projects/tatami-pass) was used at the **2026 National ITF Taekwon-Do Championship, in Popayán, in November**."
    },
    {
      "kind": "table",
      "head": [
        "Credentials",
        "Count"
      ],
      "rows": [
        [
          "Issued in total, with signed QR and photo",
          "309"
        ],
        [
          "Competitors",
          "213"
        ],
        [
          "Coaches",
          "55"
        ],
        [
          "Judges",
          "32"
        ]
      ]
    },
    {
      "kind": "h2",
      "text": "How it works without a network"
    },
    {
      "kind": "p",
      "text": "There are three tiers, and each works without the next. The gate **scanner** validates on its own; the **venue server** is the source of truth; the **cloud** handles registration and coordination. If the cloud goes down, the venue carries on. If the venue goes down, each scanner validates by itself."
    },
    {
      "kind": "ul",
      "items": [
        "**QR signed with Ed25519:** the scanner only needs the public key to know a credential is authentic.",
        "**Append-only records:** no sync conflicts, and the audit trail stays chained.",
        "**Built for volunteers:** running a gate takes 15 minutes of training."
      ]
    },
    {
      "kind": "p",
      "text": "I built it from inside the sport: I practice ITF Taekwon-Do, so I know the event from the queue, not from a brief."
    }
  ]
};
