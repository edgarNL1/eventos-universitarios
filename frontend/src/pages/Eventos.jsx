import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EventoCard from '../components/EventoCard';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import { apiFetch } from '../services/api';

export default function Eventos() {
    const [eventos, setEventos] = useState([]);
    const [inscritos, setInscritos] = useState(new Set());
    const [q, setQ] = useState('');
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [msg, setMsg] = useState({ type: 'error', text: '' });

    const cargar = useCallback(async () => {
        setLoading(true);
        try {
            const [data, cupos, mis] = await Promise.all([
                apiFetch('/eventos'),
                apiFetch('/eventos/cupos'),
                apiFetch('/eventos/mis-inscripciones'),
            ]);
            const lista = Array.isArray(data) ? data : data.eventos || [];

            setEventos(
                lista.map((ev) => ({
                    ...ev,
                    carrera: ev.carrera || 'General',
                    fechaHora: ev.fechaHora || ev.fecha,
                    cupoMaximo: ev.cupoMaximo ?? ev.cupo,
                    cuposDisponibles: cupos[ev.id] ?? ev.cupo,
                }))
            );
            setInscritos(new Set(mis.eventoIds));
        } catch (err) {
            setMsg({ type: 'error', text: err.message || 'Error al conectar con el servidor.' });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        cargar();
    }, [cargar]);

    const accion = async (evento, inscribir) => {
        setBusyId(evento.id);
        setMsg({ type: 'error', text: '' });
        try {
            await apiFetch(`/eventos/${evento.id}/inscripcion`, {
                method: inscribir ? 'POST' : 'DELETE',
            });

            setMsg({
                type: 'success',
                text: inscribir
                    ? `Te inscribiste en "${evento.titulo}"`
                    : 'Inscripción cancelada, el cupo fue liberado.',
            });
        } catch (err) {
            setMsg({ type: 'error', text: err.message });
        } finally {
            setBusyId(null);
            // Siempre se vuelve a pedir el estado real al servidor
            const [cupos, mis] = await Promise.all([
                apiFetch('/eventos/cupos').catch(() => null),
                apiFetch('/eventos/mis-inscripciones').catch(() => null),
            ]);
            if (cupos) {
                setEventos((prev) =>
                    prev.map((ev) => ({ ...ev, cuposDisponibles: cupos[ev.id] ?? ev.cuposDisponibles }))
                );
            }
            if (mis) setInscritos(new Set(mis.eventoIds));
        }
    };

    const renderAcciones = (ev) => {
        const yaInscrito = inscritos.has(ev.id);
        return (
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                <Link to={`/eventos/${ev.id}`} className="btn btn-ghost">
                    Ver detalle
                </Link>

                {yaInscrito ? (
                    <button
                        className="btn btn-danger"
                        disabled={busyId === ev.id}
                        onClick={() => accion(ev, false)}
                    >
                        {busyId === ev.id ? 'Procesando...' : 'Cancelar inscripción'}
                    </button>
                ) : (
                    <button
                        className="btn"
                        disabled={ev.cuposDisponibles <= 0 || busyId === ev.id}
                        onClick={() => accion(ev, true)}
                    >
                        {ev.cuposDisponibles <= 0
                            ? 'Cupo lleno'
                            : busyId === ev.id
                                ? 'Inscribiendo...'
                                : 'Inscribirme'}
                    </button>
                )}
            </div>
        );
    };

    const visibles = eventos.filter((ev) => {
        const t = q.toLowerCase();
        return (
            !t ||
            (ev.titulo || '').toLowerCase().includes(t) ||
            (ev.descripcion || '').toLowerCase().includes(t)
        );
    });

    return (
        <>
            <h1>Eventos Universitarios</h1>
            <p className="muted">Charlas, talleres, seminarios y torneos de las carreras y centros de estudiantes.</p>

            <div className="filters">
                <input
                    placeholder="Buscar por título o descripción…"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                />
            </div>

            <Alert type={msg.type} onClose={() => setMsg({ ...msg, text: '' })}>
                {msg.text}
            </Alert>

            {loading ? (
                <Spinner />
            ) : visibles.length === 0 ? (
                <p className="empty">No hay eventos que coincidan con tu búsqueda.</p>
            ) : (
                <div className="grid">
                    {visibles.map((ev) => (
                        <EventoCard key={ev.id} evento={ev}>
                            {renderAcciones(ev)}
                        </EventoCard>
                    ))}
                </div>
            )}
        </>
    );
}