# ☁️ Guía Práctica de Cloudinary para Node.js

## 1. ¿Qué es Cloudinary?
Cloudinary es un servicio en la nube que permite almacenar, gestionar y transformar imágenes y videos de forma dinámica. En lugar de guardar archivos en tu propio servidor (que consume almacenamiento y ancho de banda), los subes a Cloudinary y los sirves a través de su **CDN** optimizado.

---

## 2. Preparación

### Registrarse y obtener credenciales
1. Crea una cuenta en [Cloudinary](https://cloudinary.com).
2. En tu **Dashboard**, busca estas tres claves:
   - `Cloud Name`
   - `API Key`
   - `API Secret`

### Variables de Entorno (`.env`)
Agregalas a tu archivo `.env` para mantenerlas seguras:

```env
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
```

---

## 3. Instalación e Importación

Instala el SDK de Cloudinary:
```bash
npm install cloudinary
```

En tu archivo principal (`main.js` o `index.js`):
```javascript
import { v2 as cloudinary } from 'cloudinary';

// Configuración opcional si no usas CLOUDINARY_URL
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});
```

---

## 4. Subir una Imagen (Lo Básico)

El método más simple es `uploader.upload`. Puede recibir una **URL**, un **Path local** o un **String Base64**.

```javascript
const response = await cloudinary.uploader.upload('path/to/image.jpg', {
  folder: 'galeria_fotos', // Carpeta en Cloudinary
});

console.log(response.secure_url); // URL de la imagen subida
```

---

## 5. Clase Práctica: Integración con Multer (Express)

Para que el usuario pueda subir archivos desde el navegador (con un `input type="file"`), necesitamos **Multer** para procesar los datos del formulario.

### Paso A: Instala Multer
```bash
npm install multer
```

### Paso B: Configuración del Router
Creamos un "puente" para recibir el archivo y enviarlo a Cloudinary.

```javascript
import multer from 'multer';

const storage = multer.memoryStorage(); // Guardamos el archivo temporalmente en memoria
const upload = multer({ storage });

app.post('/upload', upload.single('archivo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).send('No se subió ningún archivo');

    // Convertimos el Buffer de Multer para enviarlo a Cloudinary
    const b64 = Buffer.from(req.file.buffer).toString("base64");
    const dataURI = "data:" + req.file.mimetype + ";base64," + b64;

    const result = await cloudinary.uploader.upload(dataURI, {
      resource_type: "auto",
      folder: "uploads"
    });

    res.json({
      message: "¡Subida exitosa!",
      url: result.secure_url,
      public_id: result.public_id
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

---

## 6. Transformaciones: Magia en Tiempo Real

Una de las mejores cosas de Cloudinary es que puedes modificar la imagen simplemente cambiando la **URL**.

### Ejemplos comunes:
Si tu imagen es: `https://res.cloudinary.com/demo/image/upload/sample.jpg`

*   **Miniatura Cuadrada (Thumbnail):**
    Agrega `w_150,h_150,c_fill` a la URL.
*   **Escala de Grises:**
    Agrega `e_grayscale`.
*   **Optimización automática:**
    Agrega `f_auto,q_auto` (Busca el mejor formato y calidad).

En código sería:
```javascript
const urlThumb = cloudinary.url(result.public_id, {
  width: 250,
  height: 250,
  crop: 'fill',
  quality: 'auto',
  fetch_format: 'auto'
});
```

---

## 7. Consejos de Seguridad 💡
- **Nunca** subas tus credenciales (`API_SECRET`) a GitHub. Usa siempre `.env`.
- Si necesitas que los usuarios suban imágenes directamente desde el frontend (sin pasar por tu backend), investiga el **"Upload Preset"** (Subidas no firmadas o *Unsigned Uploads*).
