import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EventoCard from '../components/EventoCard';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import { MOCK_EVENTOS } from '../data/mockEventos';

export default function Eventos() {
    const [eventos, setEventos] = useState([]);
    const [inscritos, setInscritos] = useState(new Set([1]));
    const [filtros, setFiltros] = useState({ q: '', carrera: '' });
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [msg, setMsg] = useState({ type: 'error', text: '' });

    const cargar = useCallback(async () => {
        setLoading(true);
        try {
            // TODO: Reemplazar con llamada real a GET /api/eventos cuando la API esté lista
            await new Promise((res) => setTimeout(res, 300));

            const filtrados = MOCK_EVENTOS.filter((ev) => {
                const coincideTexto =
                    !filtros.q ||
                    ev.titulo.toLowerCase().includes(filtros.q.toLowerCase()) ||
                    ev.descripcion.toLowerCase().includes(filtros.q.toLowerCase());
                const coincideCarrera =
                    !filtros.carrera ||
                    ev.carrera.toLowerCase().includes(filtros.carrera.toLowerCase());
                return coincideTexto && coincideCarrera;
            });

            setEventos(filtrados);
        } catch (err) {
            setMsg({ type: 'error', text: 'Error al conectar con el servidor de eventos.' });
        } finally {
            setLoading(false);
        }
    }, [filtros]);

    useEffect(() => {
        const t = setTimeout(cargar, 300);
        return () => clearTimeout(t);
    }, [cargar]);

    const accion = async (evento, inscribir) => {
        setBusyId(evento.id);
        setMsg({ type: 'error', text: '' });
        try {
            // TODO: Reemplazar con POST o DELETE /api/eventos/:id/inscribir
            await new Promise((res) => setTimeout(res, 300));

            setInscritos((prev) => {
                const nuevo = new Set(prev);
                if (inscribir) nuevo.add(evento.id);
                else nuevo.delete(evento.id);
                return nuevo;
            });

            setEventos((prev) =>
                prev.map((ev) =>
                    ev.id === evento.id
                        ? { ...ev, cuposDisponibles: ev.cuposDisponibles + (inscribir ? -1 : 1) }
                        : ev
                )
            );

            setMsg({
                type: 'success',
                text: inscribir
                    ? `Te inscribiste en "${evento.titulo}"`
                    : 'Inscripción cancelada, el cupo fue liberado.',
            });
        } catch (err) {
            setMsg({ type: 'error', text: 'No se pudo procesar tu solicitud. Intenta nuevamente.' });
        } finally {
            setBusyId(null);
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
                        disabled={ev.cuposDisponibles === 0 || busyId === ev.id}
                        onClick={() => accion(ev, true)}
                    >
                        {ev.cuposDisponibles === 0
                            ? 'Cupo lleno'
                            : busyId === ev.id
                                ? 'Inscribiendo...'
                                : 'Inscribirme'}
                    </button>
                )}
            </div>
        );
    };

    return (
        <>
            <h1>Eventos Universitarios</h1>
            <p className="muted">Charlas, talleres, seminarios y torneos de las carreras y centros de estudiantes.</p>

            <div className="filters">
                <input
                    placeholder="Buscar por título o descripción…"
                    value={filtros.q}
                    onChange={(e) => setFiltros({ ...filtros, q: e.target.value })}
                />
                <input
                    placeholder="Filtrar por carrera…"
                    value={filtros.carrera}
                    onChange={(e) => setFiltros({ ...filtros, carrera: e.target.value })}
                />
            </div>

            <Alert type={msg.type} onClose={() => setMsg({ ...msg, text: '' })}>
                {msg.text}
            </Alert>

            {loading ? (
                <Spinner />
            ) : eventos.length === 0 ? (
                <p className="empty">No hay eventos próximos que coincidan con tu búsqueda.</p>
            ) : (
                <div className="grid">
                    {eventos.map((ev) => (
                        <EventoCard key={ev.id} evento={ev}>
                            {renderAcciones(ev)}
                        </EventoCard>
                    ))}
                </div>
            )}
        </>
    );
}
