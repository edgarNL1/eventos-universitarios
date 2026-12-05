
const eventosDB = require('../data/eventos');
const inscripcionesDB = require('../data/inscripciones');

// Registrar una inscripción
exports.inscribir = (req, res) => {
    const eventoId = Number(req.params.id);

    // Supabase utiliza UUID, por eso conservamos el ID como texto.
    const usuarioId = String(req.usuario.id);

    // 1. Comprobar que el ID del evento sea válido
    if (!Number.isInteger(eventoId) || eventoId <= 0) {
        return res.status(400).json({
            mensaje: 'El ID del evento no es válido'
        });
    }

    // 2. Comprobar que el evento existe
    const evento = eventosDB.eventos.find(
        e => e.id === eventoId
    );

    if (!evento) {
        return res.status(404).json({
            mensaje: 'Evento no encontrado'
        });
    }

    // 3. Comprobar que el usuario no esté inscrito
    const yaInscrito = inscripcionesDB.inscripciones.some(
        i => i.eventoId === eventoId &&
             String(i.usuarioId) === usuarioId
    );

    if (yaInscrito) {
        return res.status(409).json({
            mensaje: 'Ya estás inscrito en este evento'
        });
    }

    // 4. Contar las inscripciones del evento
    const totalInscritos = inscripcionesDB.inscripciones.filter(
        i => i.eventoId === eventoId
    ).length;

    // 5. Comprobar el cupo disponible
    if (totalInscritos >= evento.cupo) {
        return res.status(409).json({
            mensaje: 'El evento ya alcanzó su cupo máximo'
        });
    }

    // 6. Registrar la inscripción
    const inscripcion = {
        id: inscripcionesDB.siguienteId++,
        eventoId,
        usuarioId,
        fecha: new Date(),
        asistio: false
    };

    inscripcionesDB.inscripciones.push(inscripcion);

    return res.status(201).json({
        mensaje: 'Inscripción realizada correctamente',
        inscripcion
    });
};
