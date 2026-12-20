# Fuente del portal (no se publica: GitHub Pages ignora carpetas que empiezan por "_")

- `src/data.js`: datos (UVT, SMMLV, auxilio, usura, moratorio mensual, sanción mínima, calendario DIAN 2026). En `anios` están los valores por año (2026, 2027) que cargan las calculadoras de retención y prestaciones; el usuario puede cambiarlos en pantalla.
- `src/calc.js`: cálculos (vencimientos, retención art. 383, mora, sanción art. 641, prestaciones, UVT).
- `src/ui.js`, `src/site.css`: interfaz y estilos.
- `build.py`: genera el sitio en `site/` (y `preview/`). Formulario de descargas: `FORM_FORMATOS=https://forms.gle/CyQ64XtjGx3GynNW8 python3 build.py`.
- `make_xlsx.py`: genera los 3 Excel en `site/formatos/` (requiere node y openpyxl).
- Publicar: copiar el contenido de `site/` a la raíz del repo, commit y push a `main`.
- Actualización mensual: tasa de usura (Superfinanciera) e interés moratorio DIAN (usura − 2) en `src/data.js` (`usura`, `moratorio`, `moratorioVigente`).
- Cuando salgan la resolución de la UVT 2027 y los decretos del salario mínimo y el auxilio 2027: ajustar `anios[2027]` (y quitar su `nota`), `uvt[2027]` y `sancionMinima[2027]` en `src/data.js`, los indicadores en `build.py` y volver a generar sitio y Excel.
- Los Excel toman los valores por año de `anios`; en el archivo, las celdas amarillas de «Parámetros» y «Valores por año» se pueden editar. No cambiar los nombres de archivo de `formatos/`: los enlaza el formulario de descargas.
- Logos: `build.py` usa `_fuente/assets/` si existe; si no, los de `assets/` en la raíz.
