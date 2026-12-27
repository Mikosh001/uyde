import { Router } from 'express'
import * as budget from '../controllers/budget.controller.js'
import validateId from '../middleware/validateId.js'

const router = Router()
router.get('/items', budget.items)
router.post('/items', budget.createItem)
router.patch('/items/:id', validateId, budget.updateItem)

export default router
