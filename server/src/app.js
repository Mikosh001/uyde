import express from 'express'
import path from 'node:path'
import logger from './middleware/logger.js'
import notFound from './middleware/notFound.js'
import errorHandler from './middleware/errorHandler.js'
import homes from './routes/homes.routes.js'

const app = express()
app.use(logger)
app.use(express.json())
app.use(express.static(path.join(import.meta.dirname, '../../client')))
app.use('/api', homes)
app.use(notFound)
app.use(errorHandler)

export default app
