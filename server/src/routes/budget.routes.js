import { Router } from 'express'
import * as budget from '../controllers/budget.controller.js'

const router = Router()
router.get('/items', budget.items)
router.post('/items', budget.createItem)

export default router
