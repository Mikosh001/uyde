import { Router } from 'express'
import member from '../middleware/member.js'
import * as homes from '../controllers/homes.controller.js'

const router = Router()
router.post('/homes', homes.create)
router.post('/homes/join', homes.join)
router.get('/homes/current', member, homes.current)
router.patch('/homes/current', member, homes.update)
router.delete('/session', member, homes.logout)

export default router
