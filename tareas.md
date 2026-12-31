# Tareas

Una por sesión, en orden. Para empezar, abre una sesión nueva y escribe: **"Haz la siguiente tarea de tareas.md"**.

El contexto del proyecto y la forma de trabajar están en [CLAUDE.md](CLAUDE.md).

## Avance

**Preparación**
- [x] 1. Instalar Node y levantar la app
- [x] 2. Hacer que el build salga directo en `docs/`

**Errores**
- [ ] 3. Que la pestaña visible sea la que se modifica
- [x] 4. Pedir confirmación en "Marcar/Desmarcar Todos"
- [x] 5. Corregir los nombres cortados
- [x] 6. Hacer segura la carga de datos

**Contadores**
- [ ] 7. Juntar generaciones y categorías en un solo archivo
- [ ] 8. Mostrar el contador de la vista actual
- [ ] 9. Mostrar un resumen general
- [ ] 10. Agregar totales al TXT

**Más pokémon**
- [ ] 11. Buscar pokémon por id y no por posición
- [ ] 12. Sumar pokémon nuevos sin perder lo marcado
- [ ] 13. Agregar formas regionales
- [ ] 14. Agregar las megas nuevas

**Disponibilidad en Pokémon GO**
- [ ] 15. Elegir la fuente de datos
- [ ] 16. Generar el archivo de disponibilidad
- [ ] 17. Dejar de contar lo que no existe en el juego

**Cierre**
- [ ] 18. Borrar lo que no se usa
- [ ] 19. Escribir el README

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

## Contadores

### 7. Juntar generaciones y categorías en un solo archivo

**Problema:** los cortes por generación están copiados en `Home.vue`, `AppFooter.vue` y `dataStore.js`, y la relación entre pestaña y campo, en varios sitios más. Los contadores necesitan lo mismo.

**Pasos**
- Crear `Frontend/src/utils/pokedex.js` con la lista de generaciones (id, título, ícono y rango), la de categorías (pestaña, campo y color) y una función que devuelva los pokémon de una generación.
- Usarlo en `Home.vue`, `AppFooter.vue`, `PokimonCard.vue` y `dataStore.js`.
- En `Home.vue`, quitar `filterGens` y sus diez listas: hoy un `computed` modifica datos.

**Listo cuando**
- La app se comporta igual que antes: pestañas, generaciones, filtros, marcar todos y ambas descargas.
- Los cortes (151, 251, etc.) aparecen en un solo archivo.

### 8. Mostrar el contador de la vista actual

**Objetivo:** ver el avance de la generación y la categoría elegidas, por ejemplo "Primera Generación · Shiny: 42/151 · faltan 109".

**Pasos**
- Calcularlo con las funciones de la tarea 7.
- Mostrarlo arriba de la lista, con una barra `v-progress-linear`.

**Listo cuando**
- Cambia al marcar una carta, al cambiar de pestaña o generación y al marcar todos.
- No depende del filtro: con "Faltantes" activo muestra el mismo total.

### 9. Mostrar un resumen general

**Objetivo:** ver de una vez cuánto falta en total.

**Pasos**
- Agregar un botón que abra una ventana con una tabla: generaciones en filas, categorías en columnas y "tengo/total" en cada celda.
- Agregar una fila de total que sume las nueve generaciones, con las megas aparte.

**Listo cuando**
- Los números coinciden con el contador de la tarea 8 en al menos tres combinaciones.
- La tabla se puede leer en el celular.

### 10. Agregar totales al TXT

**Archivo:** `dataStore.js`, método `downloadDataTXT`

**Pasos**
- Agregar el resumen al inicio y el "tengo/total" en cada sección.
- Pasar los títulos a español: hoy dicen "Captured" y "Not Captured".
- Usar los nombres corregidos de la tarea 5. Para eso, mover esa función a `utils/pokedex.js`.

**Listo cuando**
- El TXT muestra los mismos números que la app y está todo en español.

---

## Más pokémon

### 11. Buscar pokémon por id y no por posición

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

### 12. Sumar pokémon nuevos sin perder lo marcado

**Problema:** quien ya usó la app nunca recibe los pokémon que se agreguen a `pokedex.json`.

**Archivos:** `Home.vue` (`mounted`), `dataStore.js`

**Pasos**
- Al abrir la app, comparar la lista guardada con `pokedex.json` y agregar solo los ids que falten.
- No borrar ni cambiar nada de lo guardado.

**Listo cuando**
- Con datos guardados y marcas hechas, al agregar un pokémon de prueba al JSON y recargar, aparece el nuevo y las marcas siguen.
- Recargar otra vez no lo duplica.
- Se quitó el pokémon de prueba.

### 13. Agregar formas regionales

**Requiere:** tareas 11 y 12.

**Decidir antes:** ¿van en una sección propia, como las megas, o junto a su generación? Recomendado: sección propia, para que los totales por generación no cambien.

**Pasos**
- Copiar desde `Side/pokedex.json` las formas con `-alola`, `-galar`, `-hisui` y `-paldea`.
- Dejar fuera `raticate-totem-alola`, `pikachu-alola-cap` y `darmanitan-galar-zen`. Quedan 57: 18 de Alola, 19 de Galar, 16 de Hisui y 4 de Paldea.
- Agregar el botón de la sección y los nombres, por ejemplo "Rattata de Alola". Los tres Tauros de Paldea deben distinguirse.
- Incluirlas en el resumen y en el TXT.

**Listo cuando**
- Se ven las 57 con imagen y nombre, y se pueden marcar.
- Lo marcado antes sigue igual.

### 14. Agregar las megas nuevas

**Requiere:** tareas 11 y 12.

**Contexto:** la app tiene 50 megas y primigenias. El 30-12-2026, `pokemon-go-api` listaba 65 en Pokémon GO, y PokéAPI tenía 49 megas que la app no trae, con ids del 10278 al 10326.

**Pasos**
- Cruzar ambas listas y agregar solo las que estén en Pokémon GO, con el id de PokéAPI (la imagen depende de ese id).
- Revisar nombres poco comunes, como `raichu-mega-x`.

Fuentes: `https://pokemon-go-api.github.io/pokemon-go-api/api/pokedex.json` (campo `megaEvolutions`) y `https://pokeapi.co/api/v2/pokemon?limit=2000`.

**Listo cuando**
- Las megas agregadas se ven con imagen y nombre, y se pueden marcar.
- El usuario revisó la lista de las agregadas.

---

## Disponibilidad en Pokémon GO

### 15. Elegir la fuente de datos

**Objetivo:** saber de dónde sacar qué pokémon existen en el juego y cuáles tienen shiny, oscuro, purificado y con suerte. Es investigación: no se cambia la app.

**Lo revisado el 30-12-2026**

| Fuente | Estado |
|---|---|
| `pogoapi.net/api/v1/released_pokemon.json` | 937 especies. Actualizado el 31-01-2026 |
| `pogoapi.net/api/v1/shiny_pokemon.json` | 863 especies. Actualizado el 31-01-2026 |
| `pogoapi.net/api/v1/shadow_pokemon.json` | 245 especies. **Es de septiembre de 2022, no sirve** |
| `pokemon-go-api.github.io/pokemon-go-api/api/pokedex.json` | Actualizado ese mismo día. Trae formas regionales y nombres en español, pero no se encontró un campo que diga qué ya salió |
| `github.com/PokeMiners/game_masters` | Datos internos del juego. Sin revisar; posible fuente para los oscuros |

**Pasos**
- Buscar una fuente vigente para los oscuros. Los purificados salen de los oscuros.
- Definir la regla para "con suerte": solo se consiguen por intercambio, y casi ningún mítico se puede intercambiar.
- Comparar cada fuente con unos 10 casos conocidos.
- Anotar la decisión en esta tarea.

**Listo cuando**
- Cada categoría tiene una fuente o una regla, con su fecha y sus límites conocidos.

### 16. Generar el archivo de disponibilidad

**Requiere:** tarea 15.

**Pasos**
- Crear `Side/getDisponibilidad.py`, que descargue las fuentes y genere `Frontend/src/mocks/disponibilidad.json`: por cada id, qué categorías existen.
- Mantenerlo separado de `pokedex.json`, para actualizarlo sin tocar las marcas.
- Permitir correcciones a mano en un archivo aparte, que el script respete.
- Si una fuente falla, el script se detiene y no sobrescribe el archivo anterior.

**Listo cuando**
- El archivo cubre todos los ids de la app.
- Los casos conocidos de la tarea 15 dan el resultado correcto.

### 17. Dejar de contar lo que no existe en el juego

**Requiere:** tareas 8, 9 y 16.

**Decidir antes:** ¿lo no disponible se oculta o se muestra en gris? Recomendado: gris en "Todos" y oculto en "Faltantes".

**Pasos**
- Quitar lo no disponible de "Faltantes", de los contadores, del resumen y del TXT.
- "Marcar/Desmarcar Todos" no debe marcar lo no disponible.
- Si el usuario ya marcó algo que figura como no disponible, contarlo igual: puede que el archivo esté atrasado.

**Listo cuando**
- "Faltantes" en Oscuro muestra solo pokémon que tienen versión oscura.
- Los números coinciden entre el contador, el resumen y el TXT.

---

## Cierre

### 18. Borrar lo que no se usa

**Pasos**
- Borrar `Side/podekex.py`, que es un ejemplo sin uso, y el `package-lock.json` vacío de la raíz.
- En `Side/getData.py`, quitar el código que está después del `return`.
- En `dataStore.js`, quitar `plugins` de dentro de `actions`: no hace nada ahí, el guardado se activa en `main.js`.

**Listo cuando**
- El build funciona, y las marcas se siguen guardando al recargar.

### 19. Escribir el README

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