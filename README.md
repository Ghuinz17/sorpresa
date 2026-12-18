# Para Silvia

Calendario de adviento personalizado: 31 días de poemas y frases, con una carta final el 31 de diciembre. Cada puerta se abre automáticamente a las 00:00 (hora local) del día correspondiente.

## Estructura

```text
index.html                  Página principal
styles.css                  Diseño
app.js                      Desbloqueo por fecha, modal, música y nieve
data.js                     Poemas, frases y carta final (editable)
assets/fotos/foto1.jpg…     Fotos optimizadas para la web
assets/fotos/mini/…         Miniaturas ligeras de la galería del día 31
assets/audio.mp3            Música de fondo
scripts/optimize_images.py  Script para regenerar las fotos optimizadas
favicon.svg
robots.txt
```

## Ver en local

Puedes abrir `index.html` directamente con doble clic. Si prefieres un servidor local:

```bash
python -m http.server 8000
```

Y entra en `http://localhost:8000`.

### Modo vista previa

Añade `?preview=1` a la URL:

```text
http://localhost:8000/?preview=1
```

Este modo abre todas las puertas, muestra el aviso «Vista previa» y salta la portada. Úsalo para revisar todos los días antes de compartir el enlace normal.

También puedes abrir directamente un día concreto:

```text
http://localhost:8000/?preview=1&day=31
```

## Editar los textos

Abre `data.js`. En la cabecera puedes cambiar `anio`, `titulo`, `subtitulo` y `musica`. Cada día tiene:

```js
{
  dia: 1,
  tipo: "poema", // "poema" o "frase"
  foto: "assets/fotos/foto1.jpg",
  texto: [
    "Primer verso",
    "Segundo verso"
  ]
}
```

El día 31 es especial y usa `carta`:

```js
{
  dia: 31,
  tipo: "carta",
  foto: "assets/fotos/foto31.jpg",
  galeriaTitulo: "Nuestros 31 días",
  carta: {
    titulo: "Para ti, en el último día del año",
    parrafos: [
      "Primer párrafo...",
      { texto: "FRASE DESTACADA", destacado: true },
      "Otro párrafo con un salto de línea\nque se respeta al mostrarlo."
    ],
    firma: "Firmado: ..."
  }
}
```

Cada elemento de `parrafos` puede ser un texto normal o un objeto `{ texto: "...", destacado: true }` para mostrar esa frase más grande, centrada y en color vino. Dentro de un párrafo puedes usar `\n` para conservar saltos de línea, como en una carta escrita a mano.

La galería del día 31 se crea automáticamente con las fotos de los 31 días, en orden: no hace falta repetir las rutas. Al pulsar una miniatura, esa foto se muestra en grande. El título de la galería se cambia con `galeriaTitulo`.

El desbloqueo se calcula siempre con la hora local del dispositivo.

## Fotos y música

Las fotos originales de `img/` **no se suben al repositorio**: pesan 224 MB y GitHub rechaza archivos de más de 100 MB. En su lugar se usan las versiones optimizadas de `assets/fotos/`.

Si quieres cambiar alguna foto:

1. Coloca la nueva foto en `img/` con el nombre `fotoN.png`, `fotoN.jpg` o similar.
2. Ejecuta:

```bash
python scripts/optimize_images.py
```

El script necesita Pillow (`pip install Pillow`). Si encuentra un HEIC con extensión `.png`, intentará convertirlo con ffmpeg. Genera de nuevo `assets/fotos/foto1.jpg` … `foto31.jpg`, crea las miniaturas de `assets/fotos/mini/` y copia `audio.mp3` a `assets/audio.mp3`.

Si solo quieres regenerar las miniaturas (por ejemplo, tras cambiar una foto grande a mano):

```bash
python scripts/optimize_images.py --solo-miniaturas
```

Si solo quieres cambiar una foto (por ejemplo, la del día 31):

1. Coloca la nueva foto en `img/` como `foto31.png`, `foto31.jpg` o similar.
2. Ejecuta:

```bash
python scripts/optimize_images.py --dia 31
```

Eso actualiza únicamente `assets/fotos/foto31.jpg` y su miniatura `assets/fotos/mini/foto31.jpg`.

También puedes sustituir directamente un archivo de `assets/fotos/` por otro JPG con el mismo nombre (y después regenerar solo las miniaturas con `--solo-miniaturas`).

## Publicar en GitHub + Vercel

1. Crea un repositorio vacío en GitHub (por ejemplo, `para-silvia`). No marques la opción de añadir un README.

> Si prefieres que el código y las fotos no estén públicos en GitHub, crea el repositorio como **privado**. Vercel puede importarlo igualmente. La web desplegada seguirá siendo accesible para quien tenga el enlace, pero no aparecerá en Google.

2. Esta carpeta ya tiene un repositorio local con el primer commit. Conéctala y súbela:

```bash
git remote add origin https://github.com/TU-USUARIO/para-silvia.git
git branch -M main
git push -u origin main
```

Si la carpeta no tuviera `.git` (por ejemplo, si la copiaste sin historial), inicialízala antes:

```bash
git init
git add .
git commit -m "Para Silvia: calendario de poemas"
git branch -M main
```

3. Entra en [Vercel](https://vercel.com) → **Add New… → Project** → importa el repositorio.
4. Configuración:
   - **Framework Preset:** Other
   - **Build Command:** vacío
   - **Output Directory:** `.` (o déjalo por defecto)
5. Pulsa **Deploy**. Vercel te dará una URL del tipo `https://para-silvia.vercel.app`.

Cada `git push` actualizará la web automáticamente.

> Importante: no hagas `git add -f img/` ni subas las fotos originales. El `.gitignore` ya las excluye. Si alguna vez ves que Git intenta incluir `img/`, revisa que estés usando el `.gitignore` de este proyecto.

## Notas

- La web lleva `noindex, nofollow` y un `robots.txt` que bloquea a los buscadores. El enlace es público para quien lo tenga, pero no aparecerá en Google.
- El desbloqueo es en el navegador (hora local). No hay servidor ni base de datos.
- La música empieza al pulsar **Comenzar** y se puede silenciar con el botón flotante.
- El día 31 muestra la carta y una galería con las 31 fotos; las miniaturas pesan mucho menos y se cargan de forma diferida.
- El calendario está pensado para diciembre de 2026. Si lo abres después de esa fecha, todas las puertas aparecerán abiertas.
