import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CupoBar from '../components/CupoBar';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import { MOCK_EVENTOS } from '../data/mockEventos';

function formatFecha(fechaIso) {
    if (!fechaIso) return 'Fecha por confirmar';
    return new Date(fechaIso).toLocaleString('es-BO', {
        dateStyle: 'full',
        timeStyle: 'short',
    });
}

export default function DetalleEvento() {
    const { id } = useParams();
    const [evento, setEvento] = useState(null);
    const [inscrito, setInscrito] = useState(false);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState({ type: 'error', text: '' });

    useEffect(() => {
        setLoading(true);
        setMsg({ type: 'error', text: '' });

        // TODO: Reemplazar con GET /api/eventos/:id cuando la API esté lista
        const timer = setTimeout(() => {
            const encontrado = MOCK_EVENTOS.find((e) => String(e.id) === String(id));
            if (encontrado) {
                setEvento({ ...encontrado });
            } else {
                setMsg({ type: 'error', text: 'El evento solicitado no existe o fue eliminado.' });
            }
            setLoading(false);
        }, 300);

        return () => clearTimeout(timer);
    }, [id]);

    const handleInscribirme = async () => {
        if (!evento || evento.cuposDisponibles <= 0 || inscrito) return;
        setBusy(true);
        setMsg({ type: 'error', text: '' });

        try {
            // TODO: Reemplazar con POST /api/eventos/:id/inscribir
            await new Promise((res) => setTimeout(res, 350));

            setEvento((prev) => ({
                ...prev,
                cuposDisponibles: prev.cuposDisponibles - 1,
            }));
            setInscrito(true);
            setMsg({ type: 'success', text: `¡Te inscribiste correctamente en "${evento.titulo}"!` });
        } catch (err) {
            setMsg({ type: 'error', text: 'Fallo al conectar con la API. Intenta nuevamente.' });
        } finally {
            setBusy(false);
        }
    };

    if (loading) return <Spinner />;

    if (!evento) {
        return (
            <>
                <Alert type="error">{msg.text || 'Evento no encontrado.'}</Alert>
                <Link to="/eventos" className="btn btn-ghost">← Volver a eventos</Link>
            </>
        );
    }

    const sinCupo = evento.cuposDisponibles <= 0;

    return (
        <>
            <div style={{ marginBottom: '1rem' }}>
                <Link to="/eventos" className="btn btn-ghost">← Volver a eventos</Link>
            </div>

            <Alert type={msg.type} onClose={() => setMsg({ ...msg, text: '' })}>
                {msg.text}
            </Alert>

            <article className="card">
                {evento.carrera && <span className="tag">{evento.carrera}</span>}
                <h1>{evento.titulo}</h1>
                <p className="muted">{evento.descripcion}</p>

                <ul className="meta">
                    <li>📅 <strong>Fecha y hora:</strong> {formatFecha(evento.fechaHora)}</li>
                    <li>📍 <strong>Lugar:</strong> {evento.lugar}</li>
                    {evento.organizador && <li>🎓 <strong>Organiza:</strong> {evento.organizador.nombre}</li>}
                </ul>

                <CupoBar cupoMaximo={evento.cupoMaximo} cuposDisponibles={evento.cuposDisponibles} />

                {/* Mensajes claros de estado */}
                {inscrito && (
                    <p className="badge badge-ok" style={{ display: 'inline-block', marginTop: '0.75rem' }}>
                        Ya estás inscrito en este evento
                    </p>
                )}
                {!inscrito && sinCupo && (
                    <p className="badge badge-off" style={{ display: 'inline-block', marginTop: '0.75rem' }}>
                        Este evento ya alcanzó su cupo máximo
                    </p>
                )}

                <div className="card-actions" style={{ marginTop: '1rem' }}>
                    <button
                        className="btn"
                        disabled={busy || sinCupo || inscrito}
                        onClick={handleInscribirme}
                    >
                        {busy
                            ? 'Procesando...'
                            : inscrito
                                ? 'Ya estás inscrito'
                                : sinCupo
                                    ? 'Evento lleno'
                                    : 'Inscribirme'}
                    </button>
                </div>
            </article>
        </>
    );
}
