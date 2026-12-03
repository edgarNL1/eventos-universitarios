require('dotenv').config()
const express = require('express')
const cors = require('cors')

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/salud', (req, res) => res.json({ ok: true }))
app.use('/api/eventos', require('./routes/eventos.routes'))

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log('API en http://localhost:' + PORT))