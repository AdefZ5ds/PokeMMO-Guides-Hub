# Cambios de esta versión

## Ronda 7b · Sprites de texto más grandes
- Sprites dentro del texto de las guías: 57×57 en PC (36×36 en móvil), excepto la guía de rusheo, que mantiene 36×36. Starry Dance: "Electro" → Electrode.

## Ronda 7 · Nueva guía: Farmeo de gimnasios 2026 · Starry Dance
- Guía nueva (`farmeo-gimnasios-starry`, objetivo Farmear) con la misma plantilla que Dancing Volcano: consumibles, equipo (Weezing, Meloetta, Blastoise, Vanilluxe, Typhlosion), 34 gimnasios en 5 regiones, 13 cambios de objeto, 5 RESET y 2 avisos. Contenido en `scripts/content/farmeo-gimnasios-starry.json`.
- Sprites 100% de librerías; solo se guardan portada, banner, 5 mapas (`public/img/starry`) y la ocarina de Corte.
- Erratas corregidas (Teletransporte, Psicocarga, Pañuelo/Gafas Elegido/as, Wobbuffet…) y lugares oficiales según WikiDex (Pueblo Lavacalda, Pueblo Azuliza, Ciudad Malvalona, Ciudad Arborada, Ciudad Azulona, Ciudad Pirita, Pueblo Azalea).
- Créditos: enlace al Google Doc oficial.

## Ronda 6 · Rusheo: pósters de liga y galería del Mundo Distorsión
- Cada liga (Fase final) abre su tarjeta con su póster (`public/img/rusheo/liga-*.webp`).
- "Mundo Distorsión" (Fase 3, Sinnoh) es un botón que despliega una galería de 11 imágenes (`public/img/rusheo/distorsion/01-11.webp`): ancho fijo, alto variable, botones Anterior/Siguiente. Para añadir imágenes, súbelas con el siguiente número y sube `DW_COUNT` en `scripts/render-rusheo.mjs`.

## Ronda 5c · Tamaño fijo de líderes (rusheo)
- Todos los sprites de líderes miden 72×72 en PC y 48×48 en móvil.

## Ronda 5b · Rusheo: sprites grandes y nombres de lugares
- Sprites de líderes más grandes, a la izquierda del paso (≈3 líneas de alto; ≈2 si el paso es corto). Nuevos: Ciudad Teja (Brycen), Ciudad Arborada (Winona), Ciudad Azafrán (Sabrina), Ciudad Canal (Byron).
- Nombres de lugares corregidos según WikiDex (solo en la guía de rusheo): Esmalta→Esmalte, Algararia→Algaria, Ciudad Arrecípolis→Arrecípolis, Ciudad Lavacalda→Pueblo Lavacalda, Jubilife→Jubileo, Canalave→Canal, Celestic→Caelestis, Pueblo Villa Raíz→Villa Raíz, Belsprout→Bellsprout, Radio Torre→Torre Radio, Faro Olivo→Faro de Olivo, Beturia→Vetusta/Vetusto, Tormellera→Teja (deducido por el contexto).

## Ronda 5 · Rusheo: líderes y botón por tramo
- Guía de rusheo: sprite del líder junto a cada "Gimnasio de …" (mismo tamaño que los Pokémon 1-4). Tabla `LEADERS` en `scripts/render-rusheo.mjs`; sin sprite (por dudas): Ciudad Arborada, Ciudad Tormellera, Ciudad Algararia y Ciudad Azafrán.
- Botón "Marcar/Desmarcar tramo" en cada uno de los 30 tramos; se guarda con el progreso.

## Ronda 4c · Pestañas en el lateral
- Las pestañas de las guías (secciones, regiones, jugadores PJ1-4) ahora viven en el índice lateral y cambian el contenido; ya no hay barras de pestañas arriba. Las guías sin pestañas enlazan a sus títulos.
- Guía de RED: el índice solo muestra Resumen, Equipo y Estrategia (sin "Generación 1-5").
- La pestaña seleccionada ahora se ve resaltada (antes no tenía estilo).

## Ronda 4b · Índice lateral y velocidad
- Todas las guías con 2+ secciones tienen índice lateral fijo a la izquierda (escritorio) o botones en filas (móvil), con la sección activa resaltada (`assets/js/toc.js`).
- Portada: sprites estáticos (antes 26 GIF animados a la vez), vídeo (≈7 MB) se pide solo al terminar de cargar y no en conexión lenta/ahorro de datos, fuentes sin bloquear el pintado, módulos cargados en paralelo.
- Guías: las secciones fuera de pantalla no se pintan hasta acercarse (`content-visibility`).

## Ronda 4 · Rediseño por objetivos
- Portada nueva: texto de presentación, buscador + botón "Filtros" (solo orden) y vídeo en un marco; debajo, 5 objetivos con su fila de portadas en cuadrícula (sin barra de desplazamiento horizontal).
- Objetivos: Derrotar jefes y raids · Farmear · Completar regiones · Criar y entrenar · Aprender lo básico. Cada guía tiene `goal` en `assets/data/guides.json` (cambia ahí el reparto).
- Plantilla de guías: migas de pan y etiqueta apuntan al objetivo; nuevas tipografías (Bricolage Grotesque + Hanken Grotesk).
- Textos nuevos en es/en/zh (`goals.*`, `hero.*`). Tema por defecto: el del sistema (claro si no hay preferencia).
- Las categorías antiguas ya no se muestran en la interfaz (siguen en los datos).

## Pedidos
- **GIF en Android**: los sprites animados ahora están dentro del proyecto (`public/img/sprites/`) y ya no dependen de raw.githubusercontent.com. Además, ya no se congelan solos con «reducir movimiento» (Android lo activa con el ahorro de batería o «quitar animaciones»): hay un botón 🎞️ en la barra para pausarlos, y la preferencia se guarda en el navegador. Causa no comprobada en un Android real: se probó con una emulación móvil con «reducir movimiento» activado.
- **Rusheo**: sprites de objetos en los objetos equipados (Restos, Cint. Negra, Antederretir, Pañl. Seda…) y en los objetos de inventario citados en pasos y consejos (MO Corte/Surf/Golpe Roca/Fuerza/Vuelo…, Bici, Bici Acrobática, Regadera, Repelente, Poción Secreta, Té, Dientes de Oro, Llaves).
- **Inicio (móvil/tablet, < 1024 px)**: botón hamburguesa que despliega bajo la barra la Lista de Guías, el buscador, los filtros por categoría y el orden.
- **Guías nuevas** (solo español, con aviso en en/zh): *Raid de Cresselia V2 (12 turnos)* y *Farmeo de gimnasios 2026 · Dancing Volcano*. Cada una incluye el PDF original en `public/docs/`.

## Bugs corregidos
- La portada llamaba a `spriteError`, que no existía (error de Alpine en consola al fallar un sprite). Ahora existe y muestra el emoji de respaldo.
- Las portadas hacían peticiones vacías (`src=""`) a imágenes ocultas.
- La guía de farmeo de gimnasios dejaba una caja vacía (`callout`) al final.
- El crédito de la guía de farmeo de gimnasios decía «Adef» (autor del archivo PDF); el banner del PDF y la descripción dicen «Ander».

## Pendiente / a tener en cuenta
- «Farmeo de gimnasios 2026» es una versión nueva (29/08/2026) de la misma guía de Ander que ya estaba publicada, con otro equipo (entra Heatran). Se agregó aparte, como se pidió.
- En ambas guías nuevas, varios objetos equipados aparecen en el PDF solo como icono y no se transcribieron (se indica en la página).
- Texto de Heatran en el PDF de farmeo: marrón oscuro sobre fondo oscuro, difícil de leer; revisar contra el PDF.
- **Líderes de gimnasio**: la guía nueva usa los sprites de Pokémon Showdown, igual que la otra guía de farmeo. Si uno no carga, se usa una copia local extraída del PDF (public/img/trainers) y, en último caso, un emoji.

## Segunda ronda
- **Cards de farmeo (las dos guías)**: cada gimnasio es una card alta; los «RESET en el CP» y «Cambiar a…» quedan como barras finas pegadas debajo de la card a la que siguen. 2 columnas en tablet/escritorio, 1 en móvil.
- **Sprites 100 % desde librería**: Pokémon (GIF) y objetos se cargan de jsDelivr (PokeAPI/sprites); si falla, de raw.githubusercontent y luego el PNG estático. Líderes: Pokémon Showdown. Se borraron `public/img/sprites/pokemon`, `still` y los iconos de objetos. Se quedan solo las dos Ocarinas y `public/img/trainers` (copias de respaldo de líderes extraídas del PDF).
- **Créditos**: la guía «Farmeo de gimnasios 2026» cita a parzivalmmo · Dancing Meloetta (enlace) como fuente original.
- **Inicio**: categorías y orden quedan ocultos tras un botón «Filtros» desplegable (cerrado por defecto).
- **Limpieza**: eliminadas las carpetas `.git` y `.github` (publicas con `npm run build`).

## Tercera ronda
- **Cards de farmeo**: las dos cards de una misma fila ahora miden lo mismo (la corta se estira) y las barras de RESET / cambio de objeto quedan debajo de su card.
- **Sprites en las notas (las dos guías de farmeo)**: cada vez que un texto nombra un Pokémon (notas, avisos de «Curar…» y cambios de objeto) se muestra solo su sprite, sin aro (aliado/rival solo consta en el texto alternativo del sprite). Si un sprite no carga (o no existe, como Rotom-Podadora), aparece el nombre en texto.

## Ronda 8
- Créditos de cierre: nueva tarjeta oscura centrada (`creditsCard` en `scripts/lib/cards.mjs`, estilos `.credits-*`) al final de todas las guías (RED, Cresselia, Meloetta, Ho-Oh, rusheo y las tres de farmeo).
- Sprites de texto en PC: 57×57 → 40×40 (móvil 36×36; rusheo sin cambios).

## Ronda 9 · Estilo glassmorphism «Escarcha Poké»
- Nuevo estilo global (`assets/css/styles.css`, bloque final): fondo degradado fijo rojo-naranja-azul con Poké Ball, paneles de vidrio translúcido con borde grueso y relieve, botones rojos con relieve.
- Modo nocturno del mismo estilo (azul noche, vidrio oscuro, selección en rojo), con el botón de tema de siempre.
- Portada y guías: paneles `.panel` (portada, objetivos), contenido de cada guía y índice lateral dentro de paneles de vidrio; barra superior y pie con desenfoque.
- Tipografía: Nunito (antes Bricolage Grotesque + Hanken Grotesk). Se retira el fondo `fondo-inicio.webp` de la portada (el archivo sigue en `public/img`).

## Ronda 10
- Fondo de todo el sitio: imagen de Pikachu en el bosque (`public/img/fondo-sitio.webp` + versión vertical `fondo-sitio-movil.webp` para móviles), fija al hacer scroll; velo claro/oscuro según el tema. Se quita el degradado y la Poké Ball.
- Android: las tarjetas de equipo ya no ensanchan la columna (se cortaban a 360 px); menos relleno lateral en paneles y guías en pantallas ≤480 px; fondo fijo con `100lvh` para que no salte con la barra de direcciones.
- Vídeo de la portada: se reproduce solo al entrar (`autoplay`) y ya no tiene botón de pausa; si el sistema lo detiene (segundo plano, ahorro de batería) se retoma solo.

## Ronda 10b
- Fondo del sitio desenfocado (blur 22 px + velo más fuerte) para que no sea notorio; solo se distinguen los colores del bosque.
- Avisos (`.callout`): fondo de vidrio legible con borde dorado (antes amarillo sobre amarillo).

## Ronda 11 · Nueva guía «Dónde entrenar EVs: mejores spots todo el año»
- Guía `evs-spots` (objetivo Crianza y entrenamiento, categoría Estadísticas): pestañas laterales Preparación, PS, Ataque, Defensa, At. Esp., Def. Esp. y Velocidad. Contenido en `scripts/content/evs-spots.json`, render en `scripts/render-evs.mjs`.
- Tabla de vitaminas y bayas con sprite del objeto y luego el nombre; cada spot es una tarjeta con captura del PDF y fila de sprites de los Pokémon que aparecen (con etiqueta «según estación» donde el PDF lo indica).
- Imágenes extraídas del PDF en `public/img/evs/`, banner y portada desde la ilustración de estaciones del PDF.
- Créditos: solo el título del documento (sin autor); pendiente que el usuario aporte autor/enlace.

## Ronda 12 · Nueva guía «Team ideal para completar la Pokédex»
- Guía `team-dex` (objetivo Farmeo): equipo de 6 con tarjetas (sprite, naturaleza/IVs, habilidad, objeto con icono, movimientos y función), mochila con iconos de objetos, 5 consejos con sprites en línea y recursos (guía web y vídeo). Una sola página con secciones e índice lateral.
- Correcciones de nombres respecto al PDF: «Treparocas»→Treparrocas, «Teletransportación»→Teletransporte (WikiDex). «Toxisfera» y «Puño Drenaje» son la variante de España (Hispanoamérica: Toxiesfera / Puño Drenador).
- Créditos con el enlace al vídeo original proporcionado por el usuario.

## Ronda 13 · «Team ideal para completar la Pokédex»: ruta por región
- La guía `team-dex` pasa a pestañas laterales: Equipo | Ruta por región | Recursos; dentro de «Ruta por región», subpestañas Kanto, Johto, Hoenn, Sinnoh y Teselia (40 rutas, 203 Pokémon de la hoja de MegaBladers).
- Cada Pokémon con sprite arriba, nombre y etiqueta de tipo de encuentro (punto del color de la hoja + texto); leyenda al inicio. Datos en `scripts/content/team-dex-rutas.json`.
- Erratas corregidas: Weddle→Weedle, Ratatta→Rattata, Swinumb→Swinub, Fineon→Finneon, Petilill→Petilil, Snubull→Snubbull, Farfetch→Farfetch'd, Nidoran→♀/♂, Valle Eolico→Valle Eólico.
- Créditos: MegaBladers (enlace al canal) y botón a la hoja original.

## Ronda 14 · Pokédex (v21)
- Nueva página `pokedex.html` con enlace fijo «Pokédex» en la cabecera (portada, guías y la propia página).
- 649 Pokémon con pestañas Nacional / Kanto / Johto / Hoenn / Sinnoh / Teselia (por generación) y vista cuadrícula o lista.
- Por Pokémon: check «Visto» y «Capturado» independientes, check «Shiny conseguido» y contador libre de formas; totales de la lista y de la pestaña.
- Búsqueda por número o nombre y filtros por tipo, estado, formas, shiny y datos de captura.
- Listas de marcado en `localStorage` (clave `pmmo-dex-v1`): crear vacía o copiando la actual, cambiar entre ellas, renombrar y borrar con confirmación. Nunca se sobrescribe otra lista.
- Ficha en ventana: lo primero es «Mejor lugar de captura» (mayor tasa entre los lugares registrados; hordas solo si no hay otro método; desempate: todo el año, menor nivel), luego otros lugares, tipos y debilidades (tabla de 5.ª gen., sin habilidades), stats, habilidades, grupo huevo, género y evolución.
- Datos: nº, nombre y tipos de los 649 leídos de la Pokédex de PikaMMO; ficha completa (stats, habilidades, lugares) solo para los Pokémon ya recolectados (ver `scripts/content/pokedex-pikammo-raw.json`). El resto muestra «Sin dato fiable». Regenerar con `node scripts/build-pokedex-data.mjs`.
- Pendiente/avisos: nombres solo en inglés (es/zh sin verificar); algunos lugares conservan el nombre en francés de PikaMMO; tablas muy grandes (p. ej. Zubat, Geodude) solo se leyeron como extracto o no se leyeron.

## Ronda 15 · Pokédex: estaciones, icono y evolución (v22)
- Ficha: pestañas Primavera / Verano / Otoño / Invierno dentro de «Mejor lugar de captura». Se abre sola la estación actual (por mes: ene/may/sep primavera, feb/jun/oct verano, mar/jul/nov otoño, abr/ago/dic invierno; fuente PikaMMO) y se puede cambiar a mano. No detecta eventos que aceleran la rotación (p. ej. Guerras Shiny).
- El mejor lugar se calcula por estación (mayor tasa; hordas solo si no hay otro método; desempate menor nivel). La Zona Safari no se recomienda salvo que sea el único sitio (se avisa). Si PikaMMO no lista el Pokémon en esa estación, lo dice.
- «Otros lugares» se filtra por la estación elegida.
- Menú: el enlace «Pokédex» pasa a ser un icono (aparato Pokédex en SVG) con etiqueta de accesibilidad, en portada, guías y Pokédex.
- Evolución: sprites clicables (abren la ficha de ese Pokémon). Se construyen leyendo los nombres del texto de evolución de PikaMMO, así que solo hay línea donde hay dato; las ramas (p. ej. Tyrogue) se muestran en fila.


## Ronda 16 · Guía Farmeo de Morimoto y Cynthia (v23)
- Nueva guía de una sola página con secciones, tarjetas de equipo (Metagross, Dragonite, Gengar opcional), ganancias (48.300 con Amuleto Moneda marcado sin verificar), pasos numerados sin casillas, errores comunes y créditos de cierre (vídeo y foro; sin verificar cambios posteriores al 21/02/2025).
- Aviso automático de estación en la sección de Cynthia (mes del dispositivo).
- Nombres pasados a español oficial: «Manto Encubierto» y naturaleza Firme de Dragonite confirmados por el usuario para PokeMMO; «Exp. Reamp» → «Repartir Experiencia», «Compensación» se mantiene. Contradicciones del PDF (naturalezas) señaladas en las tarjetas.
- Pasos de Morimoto y Cynthia rehechos como tarjetas numeradas con sprite y movimientos en negrita; IVs/EVs máximos en verde.
