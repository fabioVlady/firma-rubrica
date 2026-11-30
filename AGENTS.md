# AGENTS.md

## Qué es
Frontend Angular 16 (NgModules, no standalone) para firmar PDFs con la API local de escritorio **Jacobitus** (AGETIC) en `https://localhost:9000`. No hay backend en este repo.

## Comandos
- `npm install` — Node 18 / Angular CLI 16.
- `npm start` — `ng serve` en http://localhost:4200.
- `npm run build` — build **production por defecto** (budgets 2 MB) en `dist/ext-jac-front`. Referencia actual: ~962 KB inicial (main ~605 KB).
- `npx ng build --configuration development` — build sin optimizar.
- Tests: `npx ng test --watch=false --browsers=ChromeHeadless` (no usar `npm test`, queda en watch). Suite actual: 1 fallo obsoleto en `src/app/app.component.spec.ts` (espera markup que ya no existe).
- No hay lint/formatter configurados.

## Rutas / flujo
- `/firma-rubrica`: flujo principal (subir PDF → preview con pdf.js → arrastrar rúbrica → firmar/descargar).
- `/firma-digital`: formulario de firma aislado.
- `/` queda vacío: `AppComponent` solo renderiza `<router-outlet>`.
- El modal de firma usa `app-firma-digital` (activo). `app-firma-token` es legado: sigue declarado en `AppModule` y su uso está comentado en `pdf-viewer.component.html`; no borrar sin revisar.

## API Jacobitus (verificado contra el servicio local)
- Docs: https://localhost:9000/apidoc/ — OpenAPI 3.1 en https://localhost:9000/apidoc/openapi/jacobitus-escritorio.json
- Tags: `estado`, `token`, `firmador`, `validador`.
- Usados por la app: `GET /api/token/connected`, `POST /api/token/data`, `POST /api/token/firmar_pdf`, `POST /api/validar_pdf`.
- Envelope de respuesta: `{ datos, finalizado, mensaje }`; comprobar `finalizado === true` antes de leer `datos`.
- Los PDF viajan como base64 **sin** prefijo `data:...;base64,`; la UI los muestra con prefijo y lo quita al enviar. `firmar_pdf` devuelve `datos.pdf_firmado` (base64).
- La URL está hardcodeada y duplicada en `firma-token.service.ts` y `firma-digital.service.ts` (no hay `environment.ts` ni proxy). Si cambia, actualizar ambas o consolidar.

## Gotchas
- El servicio es HTTPS local con certificado self-signed: hay que abrir/aceptar `https://localhost:9000` en el navegador antes de que las llamadas funcionen; CORS lo define el servicio.
- `isUserSOWindows()` decide el dibujo de la rúbrica: en Windows se envía `rubrica` y la pinta el servidor; en otros SO se pinta en cliente con `html2canvas` + `pdf-lib` después de firmar. Probar ambos caminos.
- Las coordenadas de la rúbrica se convierten de píxeles del preview a puntos PDF en `pdf-viewer.component.ts` (`openModalFirmaDigital`).
- `pdfjs-dist` está fijado en 2.13 y usa worker manual en `src/assets/pdf.worker.js` (~1.9 MB, se copia a `dist`). Si se actualiza pdf.js, regenerar ese worker.
- Dependencias desalineadas: `@angular/cdk@19` con Angular 16 (el build pasa; probar drag-drop si se toca). `sweetalert2` figura en `allowedCommonJsDependencies` de `angular.json` pero no está instalado.
- Warnings de build conocidos (no rompen): autoprefixer (`color-adjust`, `justify-content: start/end`) y selector `.table>>>*` del Bootstrap vendorizado.
- Peso del build concentrado en `src/styles.scss` (~1.8k líneas), Bootstrap 5 vendorizado en `src/assets/style/` (cargado vía `angular.json`) y el worker de pdf.js.

## Estado del repo
- Rama `master` con solo el commit inicial; hay mucho trabajo sin commitear (`src/app/contents`, `pages`, `shared`, estilos, `angular.json`). `HEAD` no refleja la app actual.

## Convenciones
- TS estricto (`strict`, `strictTemplates`), SCSS, comillas simples, indentación 2 espacios.
- Nombres de dominio y UI en español; mantenerlos.
- Feedback de errores con `alert()` nativo; hay bloques de SweetAlert2 comentados.
