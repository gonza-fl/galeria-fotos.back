import { Router } from 'express'
import upload from '../middlewares/upload.middleware.js'
import { uploadFile, searchFile } from '../controllers/media.controller.js'

const router = Router()

router.post('/post-file', upload.single('archivo'), uploadFile)
router.get('/search-file', searchFile)

export default router
