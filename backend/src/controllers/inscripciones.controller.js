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
    const evento = eventosDB.eventos.find(e => e.id === eventoId);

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

    // 5. Comprobar el cupo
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

// Cancelar mi inscripción (libera el cupo)
exports.cancelar = (req, res) => {
    const eventoId = Number(req.params.id);
    const usuarioId = String(req.usuario.id);

    if (!Number.isInteger(eventoId) || eventoId <= 0) {
        return res.status(400).json({ mensaje: 'El ID del evento no es válido' });
    }

    const indice = inscripcionesDB.inscripciones.findIndex(
        i => i.eventoId === eventoId && String(i.usuarioId) === usuarioId
    );

    if (indice === -1) {
        return res.status(404).json({ mensaje: 'No estás inscrito en este evento' });
    }

    inscripcionesDB.inscripciones.splice(indice, 1);

    return res.json({ mensaje: 'Inscripción cancelada, el cupo fue liberado' });
};

// Listar inscritos de un evento (solo organizador)
exports.listarInscritos = (req, res) => {
    const eventoId = Number(req.params.id);

    if (!Number.isInteger(eventoId) || eventoId <= 0) {
        return res.status(400).json({ mensaje: 'El ID del evento no es válido' });
    }

    const evento = eventosDB.eventos.find(e => e.id === eventoId);
    if (!evento) {
        return res.status(404).json({ mensaje: 'Evento no encontrado' });
    }

    const inscritos = inscripcionesDB.inscripciones.filter(i => i.eventoId === eventoId);

    return res.json({
        evento: evento.titulo,
        cupo: evento.cupo,
        totalInscritos: inscritos.length,
        cupoDisponible: evento.cupo - inscritos.length,
        inscritos
    });
};

// Marcar asistencia de un inscrito (solo organizador)
exports.marcarAsistencia = (req, res) => {
    const eventoId = Number(req.params.id);
    const usuarioId = String(req.params.usuarioId);
    const { asistio } = req.body;

    if (!Number.isInteger(eventoId) || eventoId <= 0) {
        return res.status(400).json({ mensaje: 'El ID del evento no es válido' });
    }

    if (typeof asistio !== 'boolean') {
        return res.status(400).json({ mensaje: 'El campo "asistio" debe ser true o false' });
    }

    const inscripcion = inscripcionesDB.inscripciones.find(
        i => i.eventoId === eventoId && String(i.usuarioId) === usuarioId
    );

    if (!inscripcion) {
        return res.status(404).json({ mensaje: 'Inscripción no encontrada' });
    }

    inscripcion.asistio = asistio;

    return res.json({ mensaje: 'Asistencia actualizada', inscripcion });
};

// Cupos disponibles de todos los eventos: { "1": 49, "2": 25 }
exports.cupos = (req, res) => {
    const resultado = {};

    eventosDB.eventos.forEach(evento => {
        const total = inscripcionesDB.inscripciones.filter(
            i => i.eventoId === evento.id
        ).length;
        resultado[evento.id] = evento.cupo - total;
    });

    return res.json(resultado);
};

// Eventos en los que está inscrito el usuario autenticado
exports.misInscripciones = (req, res) => {
    const usuarioId = String(req.usuario.id);

    const eventoIds = inscripcionesDB.inscripciones
        .filter(i => String(i.usuarioId) === usuarioId)
        .map(i => i.eventoId);

    return res.json({ eventoIds });
};