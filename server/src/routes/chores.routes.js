import { Router } from 'express'
import validateId from '../middleware/validateId.js'
import * as chores from '../controllers/chores.controller.js'

const router = Router()
router.get('/', chores.list)
router.get('/history', chores.history)
router.get('/:id', validateId, chores.get)
router.post('/', chores.create)
router.patch('/:id', validateId, chores.update)
router.delete('/:id', validateId, chores.remove)

export default router
