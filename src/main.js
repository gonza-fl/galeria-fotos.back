import express from 'express'
import morgan from 'morgan'
import cors from 'cors'
import {
  FRONTEND_URL,
  PORT,
} from './config/constants.js'
import mediaRouter from './routes/media.routes.js'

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

// Usamos el router de medios
app.use(mediaRouter)

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

