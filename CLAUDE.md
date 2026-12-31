# Pokedex-go

App web para llevar la cuenta de los pokémon de Pokémon GO: cuáles tengo y cuáles me faltan, en cinco categorías (normal, shiny, oscuro, purificado y con suerte). No tiene servidor: todo se guarda en el navegador.

Las mejoras pendientes están en [tareas.md](tareas.md) y se hacen **una por sesión**.

## Cómo trabajar una tarea

1. Lee la tarea en `tareas.md`. Si el usuario no dice cuál, es la primera sin marcar.
2. Si la tarea tiene **Decidir antes**, pregunta eso antes de tocar código.
3. Haz solo esa tarea. Si encuentras otro problema, anótalo al final de `tareas.md`, en "Encontrado por el camino", y no lo arregles.
4. Comprueba cada punto de **Listo cuando** con la app funcionando, no solo leyendo el código.
5. Ejecuta el build para que `docs/` quede al día.
6. Marca la casilla en `tareas.md`. Si cambió algo de lo que dice este archivo, actualízalo.
7. No hagas commit ni push sin que el usuario lo pida. Un push a `main` publica lo que haya en `docs/`.

## Estructura

| Ruta | Qué es |
|---|---|
| `Frontend/` | La app: Vue 3.4, Vuetify 3.5, Pinia 2 y Vite 5. JavaScript, sin TypeScript ni tests |
| `Frontend/src/components/Home.vue` | Pestañas de categoría y lista de cartas; filtra por generación y por obtenidos/faltantes |
| `Frontend/src/components/PokimonCard.vue` | Una carta: imagen, nombre, borde y clic para marcar |
| `Frontend/src/components/AppFooter.vue` | Barra inferior: generaciones, marcar todos, filtros, cargar y descargar |
| `Frontend/src/store/` | Stores de Pinia: `data`, `gen`, `tab` y `filter`. El guardado en `localStorage` está en `dataStore.js` |
| `Frontend/src/utils/pokedex.js` | Reglas compartidas: `isMega` y `canHave` (qué categorías puede tener un pokémon) |
| `Frontend/src/mocks/pokedex.json` | Lista de pokémon que usa la app: 1164 entradas |
| `Side/pokedex.json` | Lista completa de PokéAPI de abril de 2024: 1302 entradas |
| `Side/getData.py` | Script que generó esa lista |
| `docs/` | Build publicado: GitHub Pages sirve esta carpeta desde `main`. `npm run build` la vacía y la genera de nuevo. **No editar a mano** |

## Entorno

- Windows 11 con WSL (Ubuntu 24.04). **Git y Python solo están en WSL**; desde PowerShell: `wsl.exe -e git status`, `wsl.exe -e python3 script.py`.
- El repo se ve desde WSL en `/mnt/c/...`.
- Node 26.15.1 (LTS) y npm 11, instalados en WSL con nvm. Vite 5.2.
- Comandos, en una terminal de WSL y dentro de `Frontend/`: `npm ci` (dependencias), `npm run dev` (app en `http://127.0.0.1:3000`) y `npm run build`.
- Desde PowerShell, en la raíz del repo: `wsl.exe -e bash -ic "cd Frontend && npm run build"`. Tiene que ser `-ic`: con `-lc` no encuentra Node, porque nvm se carga en `~/.bashrc`.
- Para publicar: build, commit (con `docs/` incluido) y push a `main`. GitHub no compila nada: sin build, la página no cambia.
- `server.watch.usePolling` está activo en `vite.config.mjs` porque, con el repo en `/mnt/c`, sin eso la página no se actualiza al guardar.
- Para abrir desde Windows un servidor que corre en WSL, usar `http://127.0.0.1:PUERTO`. `localhost` funciona con Vite, pero en otra prueba no respondió.

## Datos: lo que hay que saber antes de tocar nada

Cada pokémon se guarda así:

```json
{"id": 1, "name": "bulbasaur", "captured": false, "shiny": false, "dark": false, "purified": false, "lucky": false}
```

Categorías: Normal = `captured`, Shiny = `shiny`, Oscuro = `dark`, Purificado = `purified`, Con suerte = `lucky`.

**Regla principal: nunca perder lo que el usuario ya marcó.**

- Las marcas viven en `localStorage`, clave `data`, con la forma `{"data": [...]}`. Las otras claves son `gen`, `tab` y `filter`. No renombrar claves ni campos.
- Los respaldos descargados (`Pokédex.json`) son ese mismo arreglo y deben poder cargarse siempre, también los antiguos. Al cargar se valida todo el archivo antes de cambiar algo, y solo se copian las marcas (`readBackup` y `uploadData`, en `AppFooter.vue`).
- Los respaldos de abril y mayo de 2024 son distintos: si se marcó una mega, traen miles de `null` y esa mega repetida (vale la última). Los primeros traen además los ids 10091 a 10277, que se ignoran.
- Para sumar pokémon basta con agregarlos al final de `pokedex.json`: al abrir, `Home.vue` agrega a los datos guardados los ids que falten, sin tocar los demás. Lo que se quite o se renombre en el JSON no cambia para quien ya usó la app.
- El `id` se guarda como número. Antes, al marcar quedaba como texto (`"1"`): `Home.vue` convierte los guardados al abrir, pero los respaldos antiguos pueden traerlo así. Comparar con `Number(id)`.
- `replacePokemonData` busca por id y cambia solo los campos recibidos; si el id no está, no hace nada. La lista no tiene que estar completa ni en orden.

Ids:

- 1 a 1025: pokédex nacional. Cortes por generación: 151, 251, 386, 493, 649, 721, 809, 905 y 1025.
- 10001 en adelante: formas alternativas y megas. La lista de la app tiene del 10001 al 10090 y del 10278 al 10326 (megas agregadas el 31-12-2026); `Side/pokedex.json` llega al 10277.
- La app muestra las 99 megas y primigenias, menos en Oscuro, salvo que ya estuvieran marcadas. Es la única combinación que se excluye. Hay otras 40 formas en la lista (Deoxys, Rotom, Giratina origen y otras) que no aparecen en ninguna pantalla.
- **No reemplazar la lista volviendo a ejecutar `getData.py`:** PokéAPI cambió nombres desde 2024 (`frillish` ahora es `frillish-male`, por ejemplo). Agregar solo lo nuevo.

## Probar cambios

- El `localStorage` es distinto en cada dirección: probar en `127.0.0.1` no toca los datos de la página publicada.
- La app envía visitas a Google Analytics. En pruebas automáticas, bloquear la red externa.
- Funciona probar con Edge sin ventana desde PowerShell:
  `msedge.exe --headless=new --user-data-dir=<carpeta temporal> --host-resolver-rules="MAP * ~NOTFOUND , EXCLUDE 127.0.0.1" <url>`
- Con la red bloqueada las imágenes no cargan; es normal, vienen de GitHub.

## Convenciones

- Textos de la app en español, menos el TXT de faltantes, que se queda en inglés y con nombres internos (tarea 8). Los valores internos (`captured`, `Obtained`, `Missing`) se quedan como están.
- Cambios chicos y en el estilo del archivo. No agregar dependencias si Vuetify o Vue ya lo resuelven.
