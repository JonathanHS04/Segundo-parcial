import express from 'express'
import { getArtistSongs, getIdentityRecommendations } from '../controllers/musicControllers.js'

const router = express.Router()

router.post('/identity', getIdentityRecommendations)
router.get('/songs', getArtistSongs)

export default router