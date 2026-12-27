import type { BlogPost } from "@/types/blog";

export const mesaListaPosSinInternet: BlogPost = {
  "slug": "mesa-lista-pos-sin-internet",
  "title": "Mesa Lista: un POS para restaurantes que sigue vendiendo sin internet",
  "summary": "Desde octubre corre en un restaurante de almuerzo en Popayán: 30 a 38 pedidos por día, comanda en 11 minutos y caja cuadrada al peso.",
  "date": "2026-12-27",
  "topics": [
    "producto",
    "fintech"
  ],
  "cta": {
    "serviceId": "product-engineering-mvp",
    "title": "¿Tu negocio tiene un proceso que se cae en hora pico?",
    "body": "Diseño y construyo el sistema que lo sostiene, medido desde el primer día. Cuéntame cómo opera hoy."
  },
  "takeaway": "Si tu negocio vende casi todo en pocas horas, el sistema no puede depender de internet. Lo primero que hay que diseñar es el peor día, no el mejor.",
  "body": [
    {
      "kind": "p",
      "text": "Un restaurante de almuerzo vende casi todo en dos horas. Si el sistema depende de internet, de una impresora o de un PC nuevo, se cae justo cuando más importa, y el local vuelve al papel."
    },
    {
      "kind": "p",
      "text": "[Mesa Lista](/projects/mesa-lista) es el POS que construí para ese escenario. Corre **dentro del local** y usa lo que el restaurante ya tiene: la tablet o el PC, los celulares de los meseros y la TV de cocina. Está **en producción en Donde Blanca, en Popayán, desde el 3 de octubre de 2026**, con un cliente que paga soporte mensual."
    },
    {
      "kind": "h2",
      "text": "Los números del piloto"
    },
    {
      "kind": "table",
      "head": [
        "Medida",
        "Resultado"
      ],
      "rows": [
        [
          "Pedidos cerrados por día de servicio",
          "30 a 38"
        ],
        [
          "Comanda lista en cocina (mediana)",
          "11 min"
        ],
        [
          "Tomar un pedido (mediana)",
          "20 s"
        ],
        [
          "Pagos que entran por Bre-B",
          "68 %"
        ],
        [
          "Diferencia en los cierres de caja",
          "$0"
        ]
      ]
    },
    {
      "kind": "h2",
      "text": "Tres decisiones que lo hicieron funcionar"
    },
    {
      "kind": "ul",
      "items": [
        "**Local primero, nube después.** El servidor vive en el local con SQLite y sincroniza cuando hay internet. Si se cae la red, el servicio sigue.",
        "**Cero hardware nuevo.** Las TVs se emparejan con un QR; nadie escribe direcciones ni códigos.",
        "**Medir desde el día uno.** Cada pantalla registra eventos. Así descubrí que el 90 % venía del PIN de administrador, y lo primero fue arreglar el registro por mesero."
      ]
    },
    {
      "kind": "p",
      "text": "La lección que más me llevo: **quitar pasos que nadie usa** (notas, propina, motivo) valió más que agregar funciones."
    }
  ]
};
