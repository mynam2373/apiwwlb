# apiwwlb

API local para guardar bloques de texto, audios e imágenes en una base SQLite. Los archivos binarios se guardan como BLOB dentro de la base; no se escriben en carpetas públicas.

## Requisitos y arranque

Requiere Node.js 22.5 o posterior y las dependencias del proyecto instaladas desde su carpeta raíz.

Desde la raíz del proyecto:

```powershell
npm run dev --prefix .\apiwwlb
```

Vite sirve la página en `http://127.0.0.1:5173` y compila Tailwind desde `apiwwlb\public\styles.css`. El servidor API se inicia en otra terminal con `node .\apiwwlb\index.js`; escucha solo en `127.0.0.1:3000`, y Vite reenvía `/api` a ese servidor.

Para generar los archivos estáticos y servirlos desde el servidor API:

```powershell
npm run build --prefix .\apiwwlb
node .\apiwwlb\index.js
```

La página compilada queda disponible en `http://127.0.0.1:3000`. Se puede cambiar el puerto API con `PORT` y la ubicación de la base con `APIWWLB_DB_PATH`. Por defecto, la base se crea en `apiwwlb\data\apiwwlb.sqlite`.

Para ejecutar las pruebas desde la raíz del proyecto:

```powershell
npm test --prefix .\apiwwlb
```

## Rutas

- `POST /api/text` — crea texto con JSON: `{"title":"nota","text":"contenido"}`. `title` es opcional.
- `POST /api/audio?filename=grabacion.mp3` — crea un audio. Enviar los bytes del archivo como cuerpo y su tipo MIME `audio/*` en `Content-Type`. Máximo 50 MB.
- `POST /api/images?filename=foto.png` — crea una imagen PNG o JPEG. Enviar los bytes del archivo como cuerpo y `image/png` o `image/jpeg` en `Content-Type`. Máximo 50 MB.
- `GET /api/items` — lista metadatos; puede filtrarse con `?type=text`, `?type=audio` o `?type=image`.
- `GET /api/items/:id` — devuelve el contenido guardado.
- `DELETE /api/items/:id` — elimina un elemento.

Las imágenes se validan por extensión, MIME y firma de archivo. El API todavía no incluye autenticación: debe mantenerse enlazada a `127.0.0.1` y no exponerse a una red pública.

## Ejemplos con PowerShell

```powershell
Invoke-RestMethod -Method Post `
  -Uri http://127.0.0.1:3000/api/text `
  -ContentType 'application/json' `
  -Body '{"title":"nota","text":"mi primer bloque"}'

Invoke-RestMethod -Method Post `
  -Uri 'http://127.0.0.1:3000/api/audio?filename=grabacion.mp3' `
  -ContentType 'audio/mpeg' `
  -InFile .\grabacion.mp3

Invoke-RestMethod -Method Post `
  -Uri 'http://127.0.0.1:3000/api/images?filename=foto.png' `
  -ContentType 'image/png' `
  -InFile .\foto.png
```
