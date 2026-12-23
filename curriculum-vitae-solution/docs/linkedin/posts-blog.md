# Posts de LinkedIn: uno por cada artículo del blog

> Borradores creados el 22 dic 2026. **Nada de esto está publicado.** Revisa, ajusta y publica a mano desde el perfil de Jhoan Burbano.
>
> - Calendario: un post por semana desde la semana del 4 de enero de 2027, martes o miércoles entre 8 y 9 a. m. (hora de Colombia).
> - La versión en español es la principal. La versión en inglés es opcional: publícala como post aparte (por ejemplo, el jueves de la misma semana) o déjala para cuando el sitio sea bilingüe. Mientras el blog esté solo en español, la versión EN enlaza a un artículo en español; avisa de eso en el texto o espera al sitio en inglés.
> - Enlaces con UTM según [UTM-LINKS.md](../UTM-LINKS.md): `utm_source=linkedin&utm_medium=post&utm_campaign=<slug>`.
> - LinkedIn penaliza un poco los enlaces en el cuerpo del post. Si prefieres, pon el enlace en el primer comentario y deja en el post "Enlace al artículo en el primer comentario". Usa el mismo enlace con UTM en ambos casos.
> - Voz de marca ([BRAND.md](../BRAND.md)): concreta, sin hype y sin cifras inventadas. Las cifras que aparecen aquí salen del artículo y conservan su fuente.

| # | Semana | Fecha sugerida | Post | Slug |
|---|---|---|---|---|
| 1 | 4 ene 2027 | mar 5 ene, 8:00–9:00 | Agentes en producción | `agentic-en-produccion` |
| 2 | 11 ene 2027 | mar 12 ene, 8:00–9:00 | Expo SDK 57 y la New Architecture | `expo-sdk-57-nueva-arquitectura` |
| 3 | 18 ene 2027 | mar 19 ene, 8:00–9:00 | iOS 27 y App Intents | `ios-27-app-intents` |
| 4 | 25 ene 2027 | mar 26 ene, 8:00–9:00 | Jetpack Compose 1.11 | `compose-1-11-compose-first` |

Si un martes no puedes, publica el miércoles a la misma hora. No publiques dos el mismo día.

---

## 1. Agentes: del demo a producción

- **Semana:** 4 de enero de 2027 · **Publicar:** martes 5 de enero, 8:00–9:00 a. m. (COL). Alternativa: miércoles 6.
- **Artículo:** [Lo que cambia cuando un agente pasa del demo a producción](https://www.jsburbano.dev/blog/agentic-en-produccion)
- **Por qué primero:** es el tema que más se alinea con la marca (Agentic Systems + Fintech) y el post destacado del blog.

### ES (principal)

Un agente que acierta el 95 % de las veces es un demo espectacular.
Y un producto inaceptable si el 5 % restante toca dinero.

Desde 2023 construyo sistemas multi-agente y he integrado pagos con transacciones reales. La distancia entre esas dos cosas casi nadie la mide.

Un demo corre una vez, con el input que elegiste, mientras lo miras. Producción es lo contrario: inputs que no anticipaste, miles de ejecuciones, nadie mirando y errores que se quedan escritos en la base de datos.

Ninguna de esas cuatro cosas se arregla con un mejor prompt.

Lo que sí me ha funcionado:

→ Varios agentes con un rol estrecho cada uno, en vez de uno "inteligente".
→ Un schema que valida cada salida antes de que toque tus datos.
→ Evals en CI, armados con los casos que ya fallaron en producción.
→ Presupuesto de tokens y techo de latencia por operación, con una ruta degradada.
→ El humano solo donde la acción es irreversible. Lo demás es fricción.

La pregunta que uso para saber si algo está listo: ¿qué pasa cuando el agente se equivoca? Si la respuesta es una intención y no un mecanismo, todavía es un demo con suerte.

En el artículo dejo el checklist completo que reviso antes de lanzar.

👉 https://www.jsburbano.dev/blog/agentic-en-produccion?utm_source=linkedin&utm_medium=post&utm_campaign=agentic-en-produccion

#AgenticAI #IngenieríaDeProducto #LLM

### EN (opcional)

An agent that gets it right 95% of the time is a great demo.
And an unacceptable product if the other 5% touches money.

I've built multi-agent systems since 2023 and integrated payments with real transactions. Almost nobody measures the gap between those two things.

A demo runs once, with the input you picked, while you watch. Production is the opposite: inputs you didn't expect, thousands of runs, nobody watching, and mistakes that stay written in your database.

A better prompt fixes none of that.

What has worked for me:

→ Several agents with one narrow role each, instead of one "smart" agent.
→ A schema that validates every output before it touches your data.
→ Evals in CI, built from the cases that already failed in production.
→ A token budget and a latency ceiling per operation, with a degraded path.
→ A human only where the action can't be undone. Everything else is friction.

The question I use to decide if it's ready: what happens when the agent is wrong? If the answer is an intention and not a mechanism, it's still a lucky demo.

The full pre-launch checklist is in the article (in Spanish for now).

👉 https://www.jsburbano.dev/blog/agentic-en-produccion?utm_source=linkedin&utm_medium=post&utm_campaign=agentic-en-produccion

#AgenticAI #ProductEngineering #LLM

---

## 2. Expo SDK 57 y el fin de la Old Architecture

- **Semana:** 11 de enero de 2027 · **Publicar:** martes 12 de enero, 8:00–9:00 a. m. (COL). Alternativa: miércoles 13.
- **Artículo:** [Expo SDK 57 y el fin de la Old Architecture](https://www.jsburbano.dev/blog/expo-sdk-57-nueva-arquitectura)

### ES (principal)

Si tu app de React Native sigue en Expo SDK 54 o anterior, ya no hay un flag que te salve.
Desde SDK 55, la New Architecture está siempre activa y no se puede desactivar.

Antes, cuando una librería nativa se rompía, la apagabas y seguías. Ahora la dependencia se migra o se reemplaza. No hay otra salida.

Y hay un cambio que rompe builds sin avisar: desde SDK 56, `expo prebuild` borra y regenera las carpetas `android` e `ios` por defecto. Si tocaste un Gradle, un entitlement o un Podfile a mano, desaparece en el siguiente prebuild.

El orden que yo seguiría:

1. Haz el inventario de dependencias nativas y revisa cuáles soportan la New Architecture. Esa lista es tu plan real.
2. Pasa cada cambio nativo hecho a mano a un config plugin, con el build actual todavía en verde.
3. Sube un SDK a la vez. Saltar de 54 a 57 mezcla tres grupos de breaking changes en un diff que nadie puede bisecar.
4. Prueba en un dispositivo físico, no solo en el simulador.
5. Solo entonces, features nuevas.

La idea clave: el trabajo no es subir de versión. Es saber qué librerías siguen asumiendo el Bridge.

Cada versión que te atrasas convierte un upgrade de una semana en un proyecto de un mes.

👉 https://www.jsburbano.dev/blog/expo-sdk-57-nueva-arquitectura?utm_source=linkedin&utm_medium=post&utm_campaign=expo-sdk-57-nueva-arquitectura

#ReactNative #Expo #DesarrolloMobile

### EN (opcional)

If your React Native app is still on Expo SDK 54 or older, there's no flag left to save you.
Since SDK 55, the New Architecture is always on and can't be turned off.

Before, when a native library broke, you switched it off and moved on. Now the dependency gets migrated or replaced. There's no other way out.

There's also a change that breaks builds silently: since SDK 56, `expo prebuild` wipes and regenerates the `android` and `ios` folders by default. If you edited a Gradle file, an entitlement or a Podfile by hand, it's gone on the next prebuild.

The order I'd follow:

1. List your native dependencies and check which ones support the New Architecture. That list is your real plan.
2. Move every hand-made native change into a config plugin, while your current build is still green.
3. Upgrade one SDK at a time. Jumping from 54 to 57 mixes three sets of breaking changes into one diff nobody can bisect.
4. Test on a physical device, not just the simulator.
5. Only then, new features.

The key point: the work isn't the version bump. It's knowing which libraries still assume the Bridge.

Every version you fall behind turns a one-week upgrade into a one-month project.

👉 https://www.jsburbano.dev/blog/expo-sdk-57-nueva-arquitectura?utm_source=linkedin&utm_medium=post&utm_campaign=expo-sdk-57-nueva-arquitectura

#ReactNative #Expo #MobileDev

---

## 3. iOS 27: App Intents deja de ser opcional

- **Semana:** 18 de enero de 2027 · **Publicar:** martes 19 de enero, 8:00–9:00 a. m. (COL). Alternativa: miércoles 20.
- **Artículo:** [iOS 27: App Intents deja de ser opcional y SiriKit queda deprecado](https://www.jsburbano.dev/blog/ios-27-app-intents)
- **Nota:** el artículo se basa en cobertura de prensa de WWDC 2026, no en las release notes de Apple. Antes de publicar, confirma en la documentación de Apple que SiriKit sigue deprecado y App Intents es el camino. Si algo cambió, ajusta el texto.

### ES (principal)

"Deprecado" no significa "roto". Significa "ya tienes fecha de vencimiento".
Y eso es lo que pasó con SiriKit en iOS 27.

Para integrar con Siri, ahora el camino es App Intents. Parece un cambio de API, pero en realidad es un cambio de diseño.

SiriKit funcionaba con dominios que definía Apple: pedir comida, reservar un viaje, mandar un mensaje. Si tu producto no encajaba, no había integración.

App Intents lo invierte: tú declaras las acciones de tu app y el sistema las muestra donde tengan sentido: Siri, Atajos, Spotlight, widgets.

Eso significa que modelar tus intents es modelar tu producto. La pregunta deja de ser "cómo conecto Siri" y pasa a ser "cuáles son las 5 a 10 acciones que alguien querría hacer sin abrir la app".

Lo que haría antes de que se acabe el margen:

→ Buscar SiriKit en el proyecto. En apps con años encima, suele haber una integración que nadie recuerda.
→ Escribir la lista de acciones con criterio de producto, no de API.
→ Migrar primero la acción más usada, no la más fácil.
→ No mezclar esa migración con cambios de concurrencia de Swift en el mismo commit.

Si tu app depende de SiriKit, métela al roadmap de este trimestre, no del próximo.

👉 https://www.jsburbano.dev/blog/ios-27-app-intents?utm_source=linkedin&utm_medium=post&utm_campaign=ios-27-app-intents

#iOS #Swift #ProductoDigital

### EN (opcional)

"Deprecated" doesn't mean "broken". It means "you now have an expiry date".
That's what happened to SiriKit in iOS 27.

To integrate with Siri, the path is now App Intents. It looks like an API change, but it's really a design change.

SiriKit worked with domains Apple defined: order food, book a ride, send a message. If your product didn't fit, there was no integration.

App Intents flips that: you declare your app's actions and the system shows them where they make sense: Siri, Shortcuts, Spotlight, widgets.

So modeling your intents is modeling your product. The question stops being "how do I connect Siri" and becomes "which 5 to 10 actions would someone want to run without opening the app".

What I'd do before the grace period runs out:

→ Search the project for SiriKit. Older apps often have an integration nobody remembers.
→ Write the list of actions with product criteria, not API criteria.
→ Migrate the most-used action first, not the easiest one.
→ Don't mix that migration with Swift concurrency changes in the same commit.

If your app depends on SiriKit, put it on this quarter's roadmap, not next quarter's.

👉 https://www.jsburbano.dev/blog/ios-27-app-intents?utm_source=linkedin&utm_medium=post&utm_campaign=ios-27-app-intents

#iOS #Swift #ProductManagement

---

## 4. Jetpack Compose 1.11 y el testing que rompe tu suite

- **Semana:** 25 de enero de 2027 · **Publicar:** martes 26 de enero, 8:00–9:00 a. m. (COL). Alternativa: miércoles 27.
- **Artículo:** [Jetpack Compose 1.11: Grid, FlexBox y el cambio de testing que te va a romper la suite](https://www.jsburbano.dev/blog/compose-1-11-compose-first)
- **Nota:** el 15–20 % de recomposiciones es una cifra *reportada* en el artículo, no una medición propia. Si la usas, déjala como "reportada" o quítala.

### ES (principal)

Vas a subir a Jetpack Compose 1.11 y tus tests van a fallar.
No por tu código: porque cambió el default.

Las APIs de testing v2 ahora son las de serie y las v1 quedaron deprecadas. v1 usaba `UnconfinedTestDispatcher`: la corrutina corría apenas la lanzabas. v2 usa `StandardTestDispatcher`: la corrutina queda en cola hasta que avanzas el reloj virtual.

Resultado: tests que pasaban empiezan a fallar de la forma más confusa. El estado que esperabas no cambió, porque la corrutina que lo cambiaba nunca corrió. No es flakiness. Es otra semántica.

El arreglo suele ser una línea: `advanceUntilIdle()` después de la acción que lanza la corrutina.

Es un cambio a mejor: v2 se comporta como la app real, y los tests que pasaban por accidente dejan de hacerlo. Pero es trabajo, y conviene presupuestarlo como una tarea propia en vez de descubrirlo con el CI en rojo.

Lo demás del release también importa: Grid, FlexBox, MediaQuery y, sobre todo, Styles, que por fin conecta Compose con un design system sin envolver cada componente.

Y el contexto: Google declaró el desarrollo de UI en Android "Compose-first". Las pantallas en Views ya no reciben features, solo mantenimiento.

👉 https://www.jsburbano.dev/blog/compose-1-11-compose-first?utm_source=linkedin&utm_medium=post&utm_campaign=compose-1-11-compose-first

#Android #JetpackCompose #Kotlin

### EN (opcional)

You're going to upgrade to Jetpack Compose 1.11 and your tests are going to fail.
Not because of your code: because the default changed.

The v2 testing APIs are now the default and v1 is deprecated. v1 used `UnconfinedTestDispatcher`: a coroutine ran as soon as you launched it. v2 uses `StandardTestDispatcher`: the coroutine waits in a queue until you advance the virtual clock.

The result: tests that used to pass start failing in the most confusing way. The state you expected never changed, because the coroutine that changed it never ran. It's not flakiness. It's different semantics.

The fix is usually one line: `advanceUntilIdle()` after the action that launches the coroutine.

It's a change for the better: v2 behaves like the real app, and tests that passed by accident stop passing. But it's work, so budget it as its own task instead of finding out with a red CI.

The rest of the release matters too: Grid, FlexBox, MediaQuery and, above all, Styles, which finally connects Compose to a design system without wrapping every component.

And the context: Google declared Android UI development "Compose-first". Screens built with Views now get maintenance only, no new features.

👉 https://www.jsburbano.dev/blog/compose-1-11-compose-first?utm_source=linkedin&utm_medium=post&utm_campaign=compose-1-11-compose-first

#Android #JetpackCompose #Kotlin

---

## Después de publicar

1. Responde los comentarios de las primeras 2 horas: es cuando LinkedIn decide cuánto mostrar el post.
2. A la semana, revisa en Clarity (o Vercel Analytics, si está activo) las sesiones con `utm_campaign=<slug>` y cuántas pasan del artículo a `/services` o `/request-service`.
3. Anota en esta tabla qué funcionó, para decidir el tema del siguiente artículo.

| Post | Impresiones (LinkedIn) | Clics al sitio (UTM) | Pasaron a /services | Notas |
|---|---|---|---|---|
| agentic-en-produccion | | | | |
| expo-sdk-57-nueva-arquitectura | | | | |
| ios-27-app-intents | | | | |
| compose-1-11-compose-first | | | | |
