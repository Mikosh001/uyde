import { Router } from 'express'
import * as homes from '../controllers/homes.controller.js'

const router = Router()
router.post('/homes', homes.create)
router.post('/homes/join', homes.join)

export default router
