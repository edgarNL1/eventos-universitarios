const db = require('../data/eventos')

function validar(datos) {
  const errores = []
  if (!datos.titulo || !datos.titulo.trim()) errores.push('El título es obligatorio')
  if (!datos.fecha || isNaN(Date.parse(datos.fecha))) errores.push('La fecha es obligatoria y debe ser válida')
  if (!datos.lugar || !datos.lugar.trim()) errores.push('El lugar es obligatorio')
  if (!Number.isInteger(datos.cupo) || datos.cupo <= 0) errores.push('El cupo debe ser un número entero mayor que 0')
  return errores
}

exports.listar = (req, res) => {
  res.json(db.eventos)
}

exports.obtener = (req, res) => {
  const evento = db.eventos.find((e) => e.id === Number(req.params.id))
  if (!evento) return res.status(404).json({ error: 'Evento no encontrado' })
  res.json(evento)
}

exports.crear = (req, res) => {
  const errores = validar(req.body)
  if (errores.length) return res.status(400).json({ errores })

  const { titulo, descripcion = '', fecha, lugar, cupo } = req.body
  const evento = {
    id: db.siguienteId++,
    titulo: titulo.trim(),
    descripcion,
    fecha,
    lugar: lugar.trim(),
    cupo,
  }
  db.eventos.push(evento)
  res.status(201).json(evento)
}

exports.actualizar = (req, res) => {
  const indice = db.eventos.findIndex((e) => e.id === Number(req.params.id))
  if (indice === -1) return res.status(404).json({ error: 'Evento no encontrado' })

  const datos = { ...db.eventos[indice], ...req.body, id: db.eventos[indice].id }
  const errores = validar(datos)
  if (errores.length) return res.status(400).json({ errores })

  db.eventos[indice] = datos
  res.json(datos)
}

exports.eliminar = (req, res) => {
  const existe = db.eventos.some((e) => e.id === Number(req.params.id))
  if (!existe) return res.status(404).json({ error: 'Evento no encontrado' })

  db.eventos = db.eventos.filter((e) => e.id !== Number(req.params.id))
  res.status(204).send()
}