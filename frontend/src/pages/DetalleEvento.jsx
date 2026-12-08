import { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import CupoBar from '../components/CupoBar';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import { apiFetch } from '../services/api';

function formatFecha(fechaIso) {
    if (!fechaIso) return 'Fecha por confirmar';
    return new Date(fechaIso).toLocaleString('es-BO', {
        dateStyle: 'full',
        timeStyle: 'short',
    });
}

function normalizarEvento(ev, cuposMap) {
    const cupoMaximo = Number(ev.cupoMaximo ?? ev.cupo ?? 0);
    const cuposDisponibles = Number(cuposMap[ev.id] ?? cuposMap[String(ev.id)] ?? cupoMaximo);
    return {
        ...ev,
        fechaHora: ev.fechaHora || ev.fecha || null,
        lugar: ev.lugar || ev.ubicacion || 'Por confirmar',
        cupoMaximo,
        cuposDisponibles,
    };
}

export default function DetalleEvento() {
    const { id } = useParams();
    const [evento, setEvento] = useState(null);
    const [inscrito, setInscrito] = useState(false);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState({ type: 'error', text: '' });

    const cargarDetalle = useCallback(async () => {
        setLoading(true);
        setMsg({ type: 'error', text: '' });
        try {
            const dataEvento = await apiFetch(`/eventos/${id}`);
            const evRaw = dataEvento.evento || dataEvento.data || dataEvento;

            let cuposMap = {};
            try {
                const dataCupos = await apiFetch('/eventos/cupos');
                cuposMap = dataCupos.cupos || dataCupos || {};
            } catch {
                cuposMap = {};
            }

            let estaInscrito = false;
            try {
                const dataInsc = await apiFetch('/eventos/mis-inscripciones');
                const lista = Array.isArray(dataInsc)
                    ? dataInsc
                    : dataInsc.inscripciones || dataInsc.data || [];
                estaInscrito = lista.some(
                    (item) =>
                        String(item.eventoId ?? item.evento?.id ?? item.id) === String(id) &&
                        String(item.estado || 'INSCRITO').toUpperCase() !== 'CANCELADO'
                );
            } catch {
                estaInscrito = false;
            }

            setEvento(normalizarEvento(evRaw, cuposMap));
            setInscrito(estaInscrito);
        } catch (err) {
            setEvento(null);
            setMsg({ type: 'error', text: err.message || 'El evento solicitado no existe o fue eliminado.' });
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        cargarDetalle();
    }, [cargarDetalle]);

    const handleInscribirme = async () => {
        if (!evento || evento.cuposDisponibles <= 0 || inscrito) return;
        setBusy(true);
        setMsg({ type: 'error', text: '' });

        try {
            const res = await apiFetch(`/eventos/${id}/inscripcion`, {
                method: 'POST',
            });
            setInscrito(true);
            setEvento((prev) => ({
                ...prev,
                cuposDisponibles: Math.max(0, Number(prev.cuposDisponibles) - 1),
            }));
            setMsg({
                type: 'success',
                text: res.mensaje || `¡Te inscribiste correctamente en "${evento.titulo}"!`,
            });
        } catch (err) {
            setMsg({ type: 'error', text: err.message || 'No se pudo completar la inscripción.' });
        } finally {
            setBusy(false);
        }
    };

    const handleCancelar = async () => {
        if (!evento || !inscrito) return;
        setBusy(true);
        setMsg({ type: 'error', text: '' });

        try {
            const res = await apiFetch(`/eventos/${id}/inscripcion`, {
                method: 'DELETE',
            });
            setInscrito(false);
            setEvento((prev) => ({
                ...prev,
                cuposDisponibles: Math.min(Number(prev.cupoMaximo), Number(prev.cuposDisponibles) + 1),
            }));
            setMsg({
                type: 'success',
                text: res.mensaje || 'Inscripción cancelada, el cupo fue liberado.',
            });
        } catch (err) {
            setMsg({ type: 'error', text: err.message || 'No se pudo cancelar la inscripción.' });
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

    const sinCupo = Number(evento.cuposDisponibles) <= 0;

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
                    {evento.organizador && (
                        <li>
                            🎓 <strong>Organiza:</strong>{' '}
                            {typeof evento.organizador === 'string' ? evento.organizador : evento.organizador.nombre}
                        </li>
                    )}
                </ul>

                <CupoBar cupoMaximo={evento.cupoMaximo} cuposDisponibles={evento.cuposDisponibles} />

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
                    {inscrito ? (
                        <button
                            className="btn btn-danger"
                            disabled={busy}
                            onClick={handleCancelar}
                        >
                            {busy ? 'Cancelando...' : 'Cancelar inscripción'}
                        </button>
                    ) : (
                        <button
                            className="btn"
                            disabled={busy || sinCupo}
                            onClick={handleInscribirme}
                        >
                            {busy ? 'Procesando...' : sinCupo ? 'Evento lleno' : 'Inscribirme'}
                        </button>
                    )}
                </div>
            </article>
        </>
    );
}