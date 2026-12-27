import type { BlogPost } from "@/types/blog";

export const expoSdk58: BlogPost = {
  "slug": "expo-sdk-58",
  "title": "Expo SDK 58: React Native 0.88, iOS 27 y Expo Router estable",
  "summary": "Expo SDK 58 salta de React Native 0.86 a 0.88, está hecho para iOS 27 y saca de experimental los loaders, el SSR y el middleware de Expo Router.",
  "date": "2026-12-27",
  "topics": [
    "mobile",
    "ios",
    "android"
  ],
  "cta": {
    "serviceId": "mobile-product",
    "title": "¿Tu app de Expo se quedó atrás de versión?",
    "body": "Hago la actualización con pruebas en iOS y Android y sin frenar tus lanzamientos. Cuéntame en qué SDK estás."
  },
  "takeaway": "Si tu app está en SDK 57, planea el salto este trimestre: son dos versiones de React Native de golpe. Hazlo en una rama aparte y con pruebas en dispositivos reales.",
  "body": [
    {
      "kind": "p",
      "text": "Expo publicó el **SDK 58 el 15 de octubre de 2026**. Dos datos marcan el tamaño del cambio: está **hecho para iOS 27** y **sube React Native de 0.86 a 0.88**, así que trae también todo lo de la 0.87."
    },
    {
      "kind": "h2",
      "text": "Lo que pasa a estable en Expo Router"
    },
    {
      "kind": "ul",
      "items": [
        "**Data loaders, renderizado en servidor y middleware** ya no necesitan flags experimentales.",
        "**Native tabs, toolbars** y la integración de navegación estándar también quedan estables.",
        "En web, si no defines `web.output`, ahora el proyecto usa salida de servidor, que **renderiza HTML en cada petición**. Si esperabas un sitio estático, decláralo."
      ]
    },
    {
      "kind": "callout",
      "tone": "warning",
      "title": "Saltar dos versiones de React Native",
      "text": "Pasar de 0.86 a 0.88 junta los cambios de dos versiones. Lee la guía de actualización de cada una antes de estimar, sobre todo si usas librerías nativas propias."
    },
    {
      "kind": "h2",
      "text": "Cómo lo haría"
    },
    {
      "kind": "ol",
      "items": [
        "Rama aparte y `npx expo install --fix` para alinear dependencias.",
        "Revisa las librerías nativas de terceros: son las que más se rompen en un salto así.",
        "Si tienes web, confirma el modo de salida antes de desplegar.",
        "Prueba en dispositivos reales con iOS 27 y en un Android de gama media antes de publicar."
      ]
    },
    {
      "kind": "p",
      "text": "Escribí sobre la versión anterior en [Expo SDK 57 y la New Architecture](/blog/expo-sdk-57-nueva-arquitectura); este salto es la continuación natural."
    }
  ],
  "sources": [
    {
      "label": "Expo — SDK 58 changelog (15 oct 2026)",
      "url": "https://expo.dev/changelog/sdk-58"
    }
  ]
};
