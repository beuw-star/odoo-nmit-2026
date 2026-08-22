import cors from 'cors'
import express from 'express'

const app = express()
const port = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    message: 'Node.js API is running',
    time: new Date().toISOString(),
  })
})

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`)
})
