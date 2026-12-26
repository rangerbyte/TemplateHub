# TemplateHub

Web para compartir impresos en blanco y esquemas de normativa de montes y medio ambiente de Castilla y León por **Telegram**, **correo** o **código QR**. Es una página estática: sin servidor, sin instalación y sin dependencias.

> Proyecto no oficial. Los impresos pertenecen a la Junta de Castilla y León; los esquemas son resúmenes orientativos sin valor jurídico. Comprueba la versión vigente en [tramitacastillayleon.jcyl.es](https://www.tramitacastillayleon.jcyl.es).

## Qué hace

- **Telegram**: abre Telegram con el mensaje y el enlace preparados; allí eliges el contacto o grupo. Si envías varios documentos, el enlace lleva a una página que los reúne.
- **Correo**: abre tu programa de correo con el asunto y los enlaces preparados.
- **QR**: muestra el código para escanearlo, descargarlo como imagen o imprimirlo en un cartel.
- **PDF adjunto**: en los dispositivos que lo permiten (sobre todo móviles), envía el archivo en lugar del enlace.
- Permite marcar varios documentos y enviarlos juntos.

Los correos y mensajes que escribes no se guardan en la app.

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub y sube estos archivos.
2. En **Settings → Pages**, elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`, y guarda.
3. Al cabo de unos minutos estará en `https://TU_USUARIO.github.io/TemplateHub/`.

Con una cuenta gratuita, el repositorio tiene que ser público. Los enlaces y los QR usan la dirección donde esté publicada la app: genera los QR definitivos desde ahí y no cambies después el nombre del repositorio ni el de los PDF.

## Añadir o cambiar un documento

1. Copia el PDF en `documentos/`. **Nunca impresos rellenados**: todo lo que haya ahí será público.
2. Añade su ficha en `documentos.js`, siguiendo las que ya hay. En los esquemas se omite `modelo`.

Para actualizar una versión, sustituye el PDF conservando el nombre del archivo; los QR ya impresos seguirán funcionando.

## Probar en local

```bash
python3 -m http.server 8765
```

Y abre <http://localhost:8765>.
