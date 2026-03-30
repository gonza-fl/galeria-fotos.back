import express from 'express'
import morgan from 'morgan'
import cors from 'cors'
import multer from 'multer'
import { v2 as cloudinary } from 'cloudinary'
import {
  CLOUDINARY_API_KEY,
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_SECRET,
  FRONTEND_URL,
  PORT,
} from './config/constants.js'

const storage = multer.memoryStorage()
const upload = multer({ storage })

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_SECRET,
  secure: true
});

const app = express()

app.use(express.json())
app.use(morgan('dev'))
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true,
}))

app.get('/health', (req, res) => {
  res.send('Server running successfully')
})

app.post('/post-file', upload.single('archivo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).send('No se subió ningún archivo');

    // Convertimos el Buffer de Multer para enviarlo a Cloudinary
    const b64 = Buffer.from(req.file.buffer).toString("base64");
    const dataURI = "data:" + req.file.mimetype + ";base64," + b64;

    const result = await cloudinary.uploader.upload(dataURI, {
      resource_type: "auto",
      folder: "galeria_fotos",
      width: 150,
      height: 150,
      crop: 'fill',
      quality: 'auto',
      fetch_format: 'auto',
    });

    res.json({
      message: "¡Subida exitosa!",
      url: result.secure_url,
      public_id: result.public_id
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
})

app.get('/search-file', (req, res) => {
  cloudinary.search
    .expression(`resource_type:image AND filename=${req.query.filename}`)
    .sort_by('uploaded_at', 'desc')
    .max_results(30)
    .execute()
    .then(result => res.json({ message: 'ok', files: result }))
    .catch(err => console.log(err))

})

const uploadImage = async (imagePath) => {

  // Use the uploaded file's name as the asset's public ID and 
  // allow overwriting the asset with new versions
  const options = {
    use_filename: true,
    unique_filename: true,
    overwrite: true,
    folder: 'galeria_fotos'
  };

  try {
    // Upload the image
    const result = await cloudinary.uploader.upload(imagePath, options);
    console.log(result);
    return result.public_id;
  } catch (error) {
    console.error(error);
  }
};

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
