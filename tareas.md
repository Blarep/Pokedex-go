# Tareas

Una por sesión, en orden. Para empezar, abre una sesión nueva y escribe: **"Haz la siguiente tarea de tareas.md"**.

El contexto del proyecto y la forma de trabajar están en [CLAUDE.md](CLAUDE.md).

## Avance

**Preparación**
- [x] 1. Instalar Node y levantar la app
- [x] 2. Hacer que el build salga directo en `docs/`

**Errores**
- [x] 3. Que la pestaña visible sea la que se modifica
- [x] 4. Pedir confirmación en "Marcar/Desmarcar Todos"
- [x] 5. Corregir los nombres cortados
- [x] 6. Hacer segura la carga de datos

**Faltantes**
- [x] 7. Quitar las megas de Oscuro
- [ ] 8. Pasar el TXT a español

**Más pokémon**
- [ ] 9. Buscar pokémon por id y no por posición
- [ ] 10. Sumar pokémon nuevos sin perder lo marcado
- [ ] 11. Agregar formas regionales
- [ ] 12. Agregar las megas nuevas

**Cierre**
- [ ] 13. Borrar lo que no se usa
- [ ] 14. Escribir el README

---

## Preparación

### 1. Instalar Node y levantar la app

**Objetivo:** poder ejecutar y compilar el proyecto desde WSL, sin cambiar todavía la app.

**Pasos**
- Instalar Node LTS en WSL con nvm. Vite 5 necesita Node 18, o 20 en adelante.
- En `Frontend/`: `npm ci`, `npm run dev` y `npm run build`.
- Si al editar un archivo la página no se actualiza sola, activar `server.watch.usePolling` en `vite.config.mjs`. Suele hacer falta cuando el repo está en `/mnt/c`.
- Anotar en `CLAUDE.md`, sección Entorno, la versión y los comandos que funcionaron, también cómo ejecutarlos desde PowerShell.

**Listo cuando**
- La app abre desde el navegador de Windows y muestra los 151 de la primera generación.
- El build termina sin errores.
- No quedan cambios en `Frontend/dist/`; si el build los generó, se descartan.

### 2. Hacer que el build salga directo en `docs/`

**Objetivo:** publicar con un solo comando y no mantener dos copias iguales.

**Decidido (30-12-2026):** la página se publica desde `main` y la carpeta `/docs`. GitHub no compila: hay que ejecutar el build antes del push.

**Pasos**
- En `vite.config.mjs`, poner `build.outDir` en `../docs` y `build.emptyOutDir` en `true`.
- Quitar `Frontend/dist/` del repo y agregarlo a `.gitignore`.
- Actualizar `CLAUDE.md`.

**Listo cuando**
- `npm run build` deja `docs/` completo, con `index.html`, `favicon.ico` y `assets/`.
- La app funciona al servir `docs/`.

---

## Errores

### 3. Que la pestaña visible sea la que se modifica

**Problema:** `Home.vue` muestra la pestaña según `defaultTab`, pero el filtro y "Marcar/Desmarcar Todos" usan `tabStore`. Se desajustan al recargar y al deslizar con el dedo, y se marca una categoría distinta de la que se ve.

**Archivo:** `Home.vue`

**Pasos**
- Usar solo `tabStore.tab` como `v-model` de `v-tabs` y de `v-window`.
- Quitar `defaultTab`, `saveTab` y el `@click` de las pestañas.

**Listo cuando**
- Con Shiny elegido, al recargar se sigue viendo Shiny y "Marcar/Desmarcar Todos" marca los shiny.
- Al deslizar de Normal a Shiny, el botón también marca los shiny.
- "Faltantes" muestra los de la pestaña visible en ambos casos.

### 4. Pedir confirmación en "Marcar/Desmarcar Todos"

**Problema:** un clic cambia una generación completa, sin aviso y sin forma de deshacerlo.

**Archivo:** `AppFooter.vue`

**Decidido (31-12-2026):** el mensaje no lleva número: "Se marcarán todos los pokémon Shiny de la Primera Generación", o "Se desmarcarán..." si ya están todos. El botón Aceptar es de color `#ff5b00`.

**Pasos**
- Abrir un `v-dialog` antes de aplicar el cambio.
- Decir exactamente qué va a pasar.

**Listo cuando**
- Cancelar no cambia nada.
- Aceptar hace lo que decía el mensaje.

### 5. Corregir los nombres cortados

**Problema:** `getName` corta el nombre en el primer guion, y algunos guiones son parte del nombre.

**Archivo:** `PokimonCard.vue`

**Pasos**
- Agregar una tabla con los nombres especiales y usarla antes de la regla general.
- Para el resto, seguir quitando la forma: `deoxys-normal` se muestra como "Deoxys".

| Nombre interno | Hoy | Debe decir |
|---|---|---|
| `nidoran-f` / `nidoran-m` | Nidoran | Nidoran ♀ / Nidoran ♂ |
| `mr-mime` / `mr-rime` | Mr | Mr. Mime / Mr. Rime |
| `mime-jr` | Mime | Mime Jr. |
| `type-null` | Type | Type: Null |
| `tapu-koko`, `-lele`, `-bulu`, `-fini` | Tapu | Tapu Koko, etc. |
| `ho-oh`, `porygon-z` | Ho Oh, Porygon Z | Ho-Oh, Porygon-Z |
| `jangmo-o`, `hakamo-o`, `kommo-o` | Jangmo O, etc. | Jangmo-o, etc. |
| `charizard-mega-x` | Charizard Mega-X | Charizard Mega X |

**Listo cuando**
- Los nombres de la tabla se ven bien. El CSS pone mayúscula a cada palabra; revisar que no arruine "Jangmo-o".
- No hay dos pokémon del 1 al 1025 con el mismo nombre visible.

### 6. Hacer segura la carga de datos

**Problema:** un JSON dañado falla sin avisar, y uno válido se rechaza si el sistema no lo identifica como `application/json`.

**Archivo:** `AppFooter.vue`, método `uploadData`

**Pasos**
- Comprobar primero que haya archivo.
- Validar el contenido y no el tipo: que sea JSON, que sea una lista y que cada elemento tenga un `id` conocido.
- Validar todo antes de cambiar algo, para no dejar una carga a medias.
- Avisar el resultado: cuántos se cargaron o por qué falló.
- Vaciar el selector al terminar, para poder cargar el mismo archivo dos veces.

**Listo cuando**
- Un respaldo descargado de la app se carga y avisa cuántos cargó.
- Un archivo dañado, uno que no es lista y uno con ids desconocidos muestran un mensaje y no cambian nada.
- Cancelar el selector no hace nada.

---

## Faltantes

### 7. Quitar las megas de Oscuro

**Requiere:** tarea 3. Sin ella, al recargar con Oscuro y Megas elegidos se vería Normal sin ninguna carta.

**Problema:** un pokémon oscuro no puede megaevolucionar, así que las megas y primigenias salen siempre como faltantes en Oscuro.

**Decidido (31-12-2026):** es la única combinación que se excluye. Todo lo demás se puede marcar, aunque todavía no haya salido en Pokémon GO (shiny, oscuros y otros) o el juego no lo permita hoy (míticos con suerte). Así no hay que mantener una lista de disponibilidad.

No cambia lo guardado en `localStorage` ni el filtro de `Home.vue`: ahí solo se agrega una línea antes, y `filterGens` se queda como está.

**Pasos**
- Crear `Frontend/src/utils/pokedex.js` con la regla, y usarla en la lista (`Home.vue`), en "Marcar/Desmarcar Todos" (`AppFooter.vue`) y en el TXT (`dataStore.js`).
- En Oscuro con Megas elegido, mostrar un texto en lugar de la lista vacía, por ejemplo "Las megas no tienen versión oscura".
- Desactivar "Marcar/Desmarcar Todos" si no hay nada que marcar: con la lista vacía, hoy diría "Se desmarcarán todos".
- Si una mega ya está marcada como oscura, no borrar la marca: se sigue viendo y se puede desmarcar.

**Listo cuando**
- En Oscuro con Megas no sale ninguna carta y se ve el texto, con cualquiera de los tres filtros.
- En Normal, Shiny, Purificado y Con suerte, las 50 megas siguen igual.
- El TXT no nombra megas en Oscuro.
- Con una mega marcada como oscura antes del cambio, se ve solo esa y la marca sigue al recargar.

### 8. Pasar el TXT a español

**Problema:** el TXT dice cuáles faltan, pero con títulos en inglés ("Captured", "Not Captured", "None") y nombres internos, como `mr-mime`.

**Archivo:** `dataStore.js`, método `downloadDataTXT`

**Pasos**
- Pasar los títulos a español, con los nombres de las pestañas: Normal, Shiny, Oscuro, Purificado y Con suerte.
- Usar los nombres corregidos de la tarea 5. Para eso, mover esa función a `utils/pokedex.js`.

**Listo cuando**
- Está todo en español y los nombres son los mismos que muestra la app.
- Los que faltan son los mismos que muestra "Faltantes", en al menos tres combinaciones de generación y pestaña.

---

## Más pokémon

### 9. Buscar pokémon por id y no por posición

**Problema:** `replacePokemonData` supone que la lista está completa y en orden. Si falta un id, modifica otro pokémon.

**Archivos:** `dataStore.js`, `PokimonCard.vue`

**Pasos**
- Buscar por id, comparando como número.
- Guardar siempre el `id` como número, y convertir los que ya estén guardados como texto.
- Al actualizar, cambiar solo los campos recibidos y conservar los demás.

**Listo cuando**
- Marcar funciona en un pokémon normal y en una mega.
- Funciona igual con una lista a la que se le quitó una entrada del medio.
- Un respaldo antiguo con ids como texto se carga bien.

### 10. Sumar pokémon nuevos sin perder lo marcado

**Problema:** quien ya usó la app nunca recibe los pokémon que se agreguen a `pokedex.json`.

**Archivos:** `Home.vue` (`mounted`), `dataStore.js`

**Pasos**
- Al abrir la app, comparar la lista guardada con `pokedex.json` y agregar solo los ids que falten.
- No borrar ni cambiar nada de lo guardado.

**Listo cuando**
- Con datos guardados y marcas hechas, al agregar un pokémon de prueba al JSON y recargar, aparece el nuevo y las marcas siguen.
- Recargar otra vez no lo duplica.
- Se quitó el pokémon de prueba.

### 11. Agregar formas regionales

**Requiere:** tareas 9 y 10.

**Decidir antes:** ¿van en una sección propia, como las megas, o junto a su generación? Recomendado: sección propia, para que las generaciones queden como están.

**Pasos**
- Copiar desde `Side/pokedex.json` las formas con `-alola`, `-galar`, `-hisui` y `-paldea`.
- Dejar fuera `raticate-totem-alola`, `pikachu-alola-cap` y `darmanitan-galar-zen`. Quedan 57: 18 de Alola, 19 de Galar, 16 de Hisui y 4 de Paldea.
- Agregar el botón de la sección y los nombres, por ejemplo "Rattata de Alola". Los tres Tauros de Paldea deben distinguirse.
- Agregar la sección en los tres sitios que separan por generación: `Home.vue` (la lista), `AppFooter.vue` ("Marcar/Desmarcar Todos") y `dataStore.js` (el TXT).

**Listo cuando**
- Se ven las 57 con imagen y nombre, y se pueden marcar.
- Lo marcado antes sigue igual.

### 12. Agregar las megas nuevas

**Requiere:** tareas 9 y 10.

**Contexto:** la app tiene 50 megas y primigenias. El 30-12-2026, PokéAPI tenía 49 megas que la app no trae, con ids del 10278 al 10326.

**Decidido (31-12-2026):** se agregan todas, aunque algunas todavía no hayan salido en Pokémon GO.

**Pasos**
- Agregar las 49, con el id de PokéAPI (la imagen depende de ese id).
- Revisar nombres poco comunes, como `raichu-mega-x`.

Fuente: `https://pokeapi.co/api/v2/pokemon?limit=2000`.

**Listo cuando**
- Las megas agregadas se ven con imagen y nombre, y se pueden marcar.
- No aparecen en Oscuro (tarea 7).
- El usuario revisó la lista de las agregadas.

---

## Cierre

### 13. Borrar lo que no se usa

**Pasos**
- Borrar `Side/podekex.py`, que es un ejemplo sin uso, y el `package-lock.json` vacío de la raíz.
- En `Side/getData.py`, quitar el código que está después del `return`.
- En `dataStore.js`, quitar `plugins` de dentro de `actions`: no hace nada ahí, el guardado se activa en `main.js`.

**Listo cuando**
- El build funciona, y las marcas se siguen guardando al recargar.

### 14. Escribir el README

**Problema:** `Frontend/README.md` es el de la plantilla de Vuetify y no hay uno del proyecto.

**Pasos**
- Crear `README.md` en la raíz: qué es, enlace a la página, cómo usarla, cómo respaldar los datos, cómo ejecutarla y cómo publicarla.
- Borrar los README de plantilla de `Frontend/`, `Frontend/src/components/` y `Frontend/src/plugins/`.

**Listo cuando**
- Alguien que no conoce el proyecto puede levantarlo siguiendo solo el README.

---

## Más adelante (opcional)

- Mostrar las otras 40 formas que ya están en la lista pero no se ven: Deoxys, Rotom, Giratina origen y otras.

## Encontrado por el camino

_Anotar aquí lo que aparezca durante una tarea y no sea parte de ella._

- La barra inferior no cabe en una ventana de 1200 px de ancho: no se ven los botones de Novena Generación, Megas y las dos descargas, y "Faltantes" sale cortado. Falta revisarla en el celular. Archivo: `AppFooter.vue`. (Visto en la tarea 1.)
- "Cargar datos" reemplaza las marcas actuales por las del archivo sin pedir confirmación: con un respaldo antiguo se pierde lo marcado después. Archivo: `AppFooter.vue`. (Visto en la tarea 6.)