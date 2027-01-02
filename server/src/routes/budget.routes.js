import { Router } from 'express'
import * as budget from '../controllers/budget.controller.js'
import validateId from '../middleware/validateId.js'

const router = Router()
router.get('/items', budget.items)
router.get('/items/:id', validateId, budget.getItem)
router.post('/items', budget.createItem)
router.patch('/items/:id', validateId, budget.updateItem)
router.delete('/items/:id', validateId, budget.deleteItem)
router.get('/expenses', budget.expenses)
router.get('/expenses/:id', validateId, budget.getExpense)
router.post('/expenses', budget.createExpense)
router.patch('/expenses/:id', validateId, budget.updateExpense)
router.delete('/expenses/:id', validateId, budget.deleteExpense)

export default router
