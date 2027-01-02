import express from 'express'
import path from 'node:path'
import logger from './middleware/logger.js'
import notFound from './middleware/notFound.js'
import errorHandler from './middleware/errorHandler.js'
import homes from './routes/homes.routes.js'
import member from './middleware/member.js'
import chores from './routes/chores.routes.js'
import budget from './routes/budget.routes.js'
import { weather } from './controllers/weather.controller.js'

const app = express()
app.use(logger)
app.use(express.json())
app.use(express.static(path.join(import.meta.dirname, '../../client')))
app.use('/api', homes)
app.use('/api/chores', member, chores)
app.use(['/api/items', '/api/expenses'], member)
app.use('/api', budget)
app.get('/api/weather/astana', member, weather)
app.use(notFound)
app.use(errorHandler)

export default app
