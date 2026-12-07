# Problemas encontrados en las pruebas con usuarios

| # | Problema | Quién lo vio | Cambio de código (archivo) | Captura antes | Captura después |
|---|---|---|---|---|---|
| 1 | Sin color, se veía muy básico | [P?] | src/app.css, public/favicon.svg, src/App.svelte (título) | axe/antes_inicio.png | axe/despues_inicio.png |
| 2 | Los botones se veían muy grandes | [P?] | src/app.css (regla `td button`) | axe/antes_inicio.png | cambios/despues_botones.png |
| 3 | La sesión estaba al final de la página y todo en una sola pantalla | [P?] | src/App.svelte, src/sesion.ts, src/app.css (pantalla de bienvenida) | axe/antes_sesion.png | axe/despues_sesion.png |antes_sesion.png | cambios/despues_bienvenida.png |