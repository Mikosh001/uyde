import { Router } from 'express'
import * as chores from '../controllers/chores.controller.js'

const router = Router()
router.get('/', chores.list)

export default router
