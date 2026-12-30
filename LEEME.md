# Landing para taller mecánico

Sitio estático en HTML, CSS y JS. No necesita backend ni compilación.

## Qué se edita

Los datos del taller, los mensajes, las fotos, los videos y los testimonios están en `config/media.json`.

| Quiero cambiar | Dónde |
|---|---|
| Nombre, dirección, horarios, teléfono, email, Instagram | `taller` |
| Número de WhatsApp de todos los botones | `taller.whatsapp` |
| Mensajes precargados | `mensajes` |
| Foto de cada servicio | `servicios` |
| Fotos de la galería | `galeria` |
| Videos | `videos` |
| Opiniones y estrellas (0 a 5) | `testimonios` |
| Leyendas de "material provisorio" | `avisos` (con `""` desaparecen) |

- El WhatsApp va con código de país y área, solo números. En Argentina: `549` + área sin 0 + número sin 15. Ejemplo: `5491122223333`.
- `email`, `instagram`, `telefono` y `mapa` se pueden dejar en `""`. Si `mapa` está vacío, "Cómo llegar" busca la dirección en Google Maps.
- En JSON van comillas dobles y no va coma después del último elemento. Si algo falla, pegalo en https://jsonlint.com.

Los textos fijos (titular, descripción de los servicios) están en `index.html`. Los colores, al principio de `css/estilos.css`.

Para buscadores y para la vista previa al compartir el enlace, cambiá también a mano `<title>` y `description` en `index.html`: WhatsApp y las redes no leen el JSON.

## Fotos

Guardalas en `assets/img/` y poné la ruta en el JSON. Usá WebP o JPG, de 1200 px de ancho y menos de 200 KB. La galería está pensada para 6 fotos: la primera y la sexta salen anchas.

## Videos

En `url` va cualquiera de estos:

- YouTube: `https://www.youtube.com/watch?v=...`, `https://youtu.be/...` o `https://www.youtube.com/shorts/...`
- Vimeo: `https://vimeo.com/123456789`
- MP4: `assets/video/archivo.mp4` o una dirección externa

`poster` es la imagen de tapa y `formato` es `vertical` u `horizontal`. Con `url` vacía aparece "Video próximamente". El video se descarga recién cuando alguien lo toca. GitHub no acepta archivos de más de 100 MB; para el sitio conviene no pasar de 5 MB por video.

## Probarlo en tu compu

Con doble clic en `index.html` no carga la configuración, porque el navegador la bloquea. Abrí una terminal en esta carpeta y corré:

    python -m http.server 8000

Después entrá a http://localhost:8000. También sirve la extensión Live Server de VS Code.

## Subirlo a GitHub Pages

1. Creá un repositorio y subí el contenido de esta carpeta, con `index.html` en la raíz.
2. En Settings > Pages elegí "Deploy from a branch", rama `main`, carpeta `/ (root)`.
3. En un par de minutos queda en `https://tu-usuario.github.io/tu-repo/`.

## Dominio propio con Cloudflare

1. En GitHub, Settings > Pages > Custom domain, escribí el dominio.
2. En Cloudflare, para `www` creá un CNAME a `tu-usuario.github.io`. Para el dominio sin www, otro CNAME en `@` al mismo destino.
3. Dejá los registros en "DNS only" hasta que GitHub emita el certificado y puedas tildar "Enforce HTTPS". Después activá el proxy.
4. En SSL/TLS usá el modo "Full". Con "Flexible" se arma un bucle de redirecciones.
5. Si cambiás una foto o un video y seguís viendo lo anterior, usá Caching > Purge Everything, o subí el archivo con otro nombre.

## Créditos

Tipografía Archivo (licencia OFL, en `assets/fonts/`). Ícono de WhatsApp de Simple Icons; la marca es de WhatsApp LLC.
