const db = {
  eventos: [
    {
      id: 1,
      titulo: 'Charla de Inteligencia Artificial',
      descripcion: 'Introducción a la IA para estudiantes',
      fecha: '2026-12-10T18:00',
      lugar: 'Auditorio principal',
      cupo: 50,
    },
    {
      id: 2,
      titulo: 'Taller de React',
      descripcion: 'Primeros pasos con React',
      fecha: '2026-12-12T15:00',
      lugar: 'Laboratorio 2',
      cupo: 25,
    },
  ],
  siguienteId: 3,
}

module.exports = db