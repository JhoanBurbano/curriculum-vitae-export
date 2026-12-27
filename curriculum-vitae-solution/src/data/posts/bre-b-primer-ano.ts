import type { BlogPost } from "@/types/blog";

export const breBPrimerAno: BlogPost = {
  "slug": "bre-b-primer-ano",
  "title": "Bre-B cumple un año: qué significa para un negocio que cobra en pesos",
  "summary": "Más de 36 millones de personas con llave y 245 entidades conectadas. Bre-B ya no es una novedad: es como paga tu cliente.",
  "date": "2026-12-27",
  "topics": [
    "fintech",
    "producto"
  ],
  "cta": {
    "serviceId": "fintech-integration",
    "title": "¿Recibes pagos por Bre-B y los cuadras a mano?",
    "body": "Integro el cobro y la conciliación en tu sistema para que la caja cuadre sola. Cuéntame cómo cobras hoy."
  },
  "takeaway": "Si tu negocio todavía no recibe Bre-B o lo concilia a mano, ese es el arreglo de este trimestre. Y en diciembre, confirma cada pago en tu banco antes de entregar.",
  "body": [
    {
      "kind": "p",
      "text": "Bre-B, el sistema de pagos inmediatos del Banco de la República, **empezó a operar en octubre de 2025**. Un año después, según El Tiempo, **más de 36 millones de personas** tienen al menos una llave registrada y hay **245 entidades conectadas**, frente a unas 25 que interoperaban antes."
    },
    {
      "kind": "p",
      "text": "El gerente del Banco, Leonardo Villar, dio otro dato que explica para quién sirve: **el 76 % de las operaciones es de menos de 100.000 pesos**. Son pagos del día a día: un almuerzo, una mensualidad, un domicilio."
    },
    {
      "kind": "h2",
      "text": "Lo que vi en un restaurante real"
    },
    {
      "kind": "p",
      "text": "En el piloto de [Mesa Lista](/projects/mesa-lista), el POS que construí para un restaurante de almuerzo en Popayán, **el 68 % de los pagos entró por Bre-B**. Con ese peso, Bre-B no puede ser «otro medio de pago» anotado en un cuaderno: tiene que entrar a la caja con la misma precisión que el efectivo."
    },
    {
      "kind": "table",
      "head": [
        "Si hoy…",
        "El problema",
        "Qué hacer"
      ],
      "rows": [
        [
          "Cuadras Bre-B mirando el celular",
          "Errores y tiempo al cierre",
          "Registrar el pago en el POS al cobrar"
        ],
        [
          "Aceptas un pantallazo como prueba",
          "Pantallazos falsos",
          "Confirmar en la app del banco antes de entregar"
        ],
        [
          "Mezclas pagos mixtos en una sola línea",
          "La caja no cuadra",
          "Registrar cada medio por separado"
        ]
      ]
    },
    {
      "kind": "callout",
      "tone": "warning",
      "title": "Diciembre: más pagos, más estafas",
      "text": "En temporada aumentan los fraudes con comprobantes falsos. La regla es simple: el pago existe cuando lo ves en tu cuenta, no cuando el cliente te muestra una pantalla."
    },
    {
      "kind": "h2",
      "text": "Lo que Bre-B todavía no resuelve"
    },
    {
      "kind": "p",
      "text": "Bre-B mueve pesos dentro de Colombia. Si tu cliente paga desde el exterior, el dinero sigue llegando por el camino de siempre, con intermediarios y conversión de moneda."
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
