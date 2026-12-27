import type { BlogPost } from "@/types/blog";

export const tatamiPassNacionalItf: BlogPost = {
  "slug": "tatami-pass-nacional-itf",
  "title": "Tatami Pass: 309 credenciales con QR firmado en el Campeonato Nacional de Taekwon-Do ITF",
  "summary": "La acreditación de un nacional se hacía en papel y de memoria. En noviembre, en Popayán, cada puerta validó credenciales firmadas aunque no hubiera red.",
  "date": "2026-11-25",
  "topics": [
    "producto"
  ],
  "cta": {
    "serviceId": "product-engineering-mvp",
    "title": "¿Organizas eventos y la entrada es un cuello de botella?",
    "body": "Construyo la acreditación y el control de accesos para que funcione con o sin red. Cuéntame el tamaño de tu evento."
  },
  "takeaway": "En un evento, el modo sin red no es un extra: es el producto. Si tu sistema necesita internet en la puerta, ya tienes un punto de falla.",
  "body": [
    {
      "kind": "p",
      "text": "En los nacionales de Taekwon-Do, la acreditación se hacía con escarapelas de papel, listas de Excel por delegación y voluntarios reconociendo a la gente de vista. El resultado eran **filas de 30 a 40 minutos el primer día** y ninguna trazabilidad."
    },
    {
      "kind": "p",
      "text": "[Tatami Pass](/projects/tatami-pass) se usó en el **Campeonato Nacional de Taekwon-Do ITF 2026, en Popayán, en noviembre**."
    },
    {
      "kind": "table",
      "head": [
        "Credenciales",
        "Cantidad"
      ],
      "rows": [
        [
          "Emitidas en total, con QR firmado y foto",
          "309"
        ],
        [
          "Competidores",
          "213"
        ],
        [
          "Coaches",
          "55"
        ],
        [
          "Jueces",
          "32"
        ]
      ]
    },
    {
      "kind": "h2",
      "text": "Cómo funciona sin red"
    },
    {
      "kind": "p",
      "text": "Son tres niveles y cada uno funciona sin el siguiente. El **scanner** de la puerta valida solo; el **servidor de la sede** es la fuente de verdad; la **nube** maneja inscripción y coordinación. Si cae la nube, sigue la sede. Si cae la sede, cada scanner valida por su cuenta."
    },
    {
      "kind": "ul",
      "items": [
        "**QR firmado con Ed25519:** el scanner solo necesita la clave pública para saber si una credencial es auténtica.",
        "**Registros que solo se agregan:** no hay conflictos al sincronizar y la auditoría queda encadenada.",
        "**Pensado para voluntarios:** operar la puerta toma 15 minutos de capacitación."
      ]
    },
    {
      "kind": "p",
      "text": "Lo construí desde dentro del deporte: practico Taekwon-Do ITF, así que conozco el evento desde la fila y no desde un brief."
    }
  ]
};
