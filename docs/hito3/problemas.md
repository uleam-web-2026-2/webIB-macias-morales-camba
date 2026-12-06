# Problemas encontrados en las pruebas
# Problemas encontrados en las pruebas con usuarios

| # | Problema | Quién lo vio | Cambio de código (archivo) | Captura antes | Captura después |
|---|---|---|---|---|---|
| 1 | Sin color, se veía muy básico | [P1, P3] | src/app.css, public/favicon.svg | axe/antes_inicio.png | cambios/despues_colores.png |
| 2 | Los botones se veían muy grandes | [P2] | src/app.css (regla `td button`) | axe/antes_inicio.png | cambios/despues_botones.png |
| 3 | La sesión estaba al fondo y todo en una sola pantalla | [P4, P5] | src/App.svelte, src/sesion.ts | axe/antes_sesion.png | cambios/despues_bienvenida.png |