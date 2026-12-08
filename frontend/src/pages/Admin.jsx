import { useCallback, useEffect, useState } from 'react';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import { apiFetch } from '../services/api';

const estadoInicialForm = {
  titulo: '',
  descripcion: '',
  fecha: '2026-12-18T16:00',
  lugar: '',
  cupo: 30,
};

export default function Admin() {
  const [eventos, setEventos] = useState([]);
  const [loadingEventos, setLoadingEventos] = useState(true);
  const [form, setForm] = useState(estadoInicialForm);
  const [creando, setCreando] = useState(false);

  const [eventoSeleccionadoId, setEventoSeleccionadoId] = useState('');
  const [detalleInscritos, setDetalleInscritos] = useState(null);
  const [loadingInscritos, setLoadingInscritos] = useState(false);
  const [busyAsistenciaId, setBusyAsistenciaId] = useState(null);

  const [msg, setMsg] = useState({ type: 'error', text: '' });

  const cargarEventos = useCallback(async () => {
    setLoadingEventos(true);
    try {
      const data = await apiFetch('/eventos');
      const lista = Array.isArray(data) ? data : data.eventos || [];
      setEventos(lista);
      if (lista.length > 0 && !eventoSeleccionadoId) {
        setEventoSeleccionadoId(String(lista[0].id));
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'No se pudieron cargar los eventos.' });
    } finally {
      setLoadingEventos(false);
    }
  }, [eventoSeleccionadoId]);

  const cargarInscritos = useCallback(async (evId) => {
    if (!evId) {
      setDetalleInscritos(null);
      return;
    }
    setLoadingInscritos(true);
    try {
      const data = await apiFetch(`/eventos/${evId}/inscritos`);
      setDetalleInscritos(data);
    } catch (err) {
      setDetalleInscritos(null);
      setMsg({ type: 'error', text: err.message || 'No se pudieron cargar los inscritos.' });
    } finally {
      setLoadingInscritos(false);
    }
  }, []);

  useEffect(() => {
    cargarEventos();
  }, [cargarEventos]);

  useEffect(() => {
    if (eventoSeleccionadoId) {
      cargarInscritos(eventoSeleccionadoId);
    }
  }, [eventoSeleccionadoId, cargarInscritos]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'cupo' ? Number(value) : value,
    }));
  };

  const handleCrearEvento = async (e) => {
    e.preventDefault();
    setMsg({ type: 'error', text: '' });

    const cupoEntero = parseInt(form.cupo, 10);
    if (!form.titulo.trim() || !form.fecha || !form.lugar.trim() || !Number.isInteger(cupoEntero) || cupoEntero <= 0) {
      setMsg({
        type: 'error',
        text: 'Completa título, fecha, lugar y un cupo entero mayor que 0.',
      });
      return;
    }

    setCreando(true);
    try {
      const creado = await apiFetch('/eventos', {
        method: 'POST',
        body: JSON.stringify({
          titulo: form.titulo.trim(),
          descripcion: form.descripcion.trim(),
          fecha: form.fecha,
          lugar: form.lugar.trim(),
          cupo: cupoEntero,
        }),
      });

      setForm(estadoInicialForm);
      setMsg({ type: 'success', text: `Evento "${creado.titulo}" creado correctamente.` });
      await cargarEventos();
      if (creado?.id) {
        setEventoSeleccionadoId(String(creado.id));
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Error al crear el evento.' });
    } finally {
      setCreando(false);
    }
  };

  const handleToggleAsistencia = async (inscrito) => {
    if (!eventoSeleccionadoId) return;
    const nuevoValor = !Boolean(inscrito.asistio);
    setBusyAsistenciaId(inscrito.usuarioId);
    setMsg({ type: 'error', text: '' });

    try {
      await apiFetch(`/eventos/${eventoSeleccionadoId}/inscritos/${inscrito.usuarioId}/asistencia`, {
        method: 'PATCH',
        body: JSON.stringify({ asistio: nuevoValor }),
      });

      setDetalleInscritos((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          inscritos: prev.inscritos.map((item) =>
            String(item.usuarioId) === String(inscrito.usuarioId)
              ? { ...item, asistio: nuevoValor }
              : item
          ),
        };
      });

      setMsg({
        type: 'success',
        text: nuevoValor ? 'Asistencia marcada como presente.' : 'Asistencia actualizada a pendiente.',
      });
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'No se pudo actualizar la asistencia.' });
    } finally {
      setBusyAsistenciaId(null);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '24px' }}>
      <div>
        <h1 style={{ margin: '0 0 6px 0' }}>Panel de Organizador</h1>
        <p className="muted" style={{ margin: 0 }}>
          Crea eventos universitarios, revisa los estudiantes inscritos y registra su asistencia.
        </p>
      </div>

      <Alert type={msg.type} onClose={() => setMsg({ ...msg, text: '' })}>
        {msg.text}
      </Alert>

      {/* Crear nuevo evento */}
      <section className="card">
        <h2 style={{ marginTop: 0 }}>Crear nuevo evento</h2>
        <form onSubmit={handleCrearEvento} style={{ display: 'grid', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>
              Título *
            </label>
            <input
              type="text"
              name="titulo"
              value={form.titulo}
              onChange={handleChange}
              placeholder="Ej. Feria de Innovación UPEA"
              style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>
              Descripción
            </label>
            <textarea
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              rows={2}
              placeholder="Breve descripción del evento"
              style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>
                Fecha y hora *
              </label>
              <input
                type="datetime-local"
                name="fecha"
                value={form.fecha}
                onChange={handleChange}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>
                Lugar *
              </label>
              <input
                type="text"
                name="lugar"
                value={form.lugar}
                onChange={handleChange}
                placeholder="Ej. Coliseo Universitario"
                style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>
                Cupo máximo *
              </label>
              <input
                type="number"
                name="cupo"
                min={1}
                value={form.cupo}
                onChange={handleChange}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
          </div>

          <div style={{ marginTop: '6px' }}>
            <button type="submit" className="btn" disabled={creando}>
              {creando ? 'Creando evento...' : 'Crear evento'}
            </button>
          </div>
        </form>
      </section>

      {/* Inscritos y asistencia por evento */}
      <section className="card">
        <h2 style={{ marginTop: 0 }}>Inscritos y asistencia</h2>

        {loadingEventos ? (
          <Spinner />
        ) : eventos.length === 0 ? (
          <p className="empty">No hay eventos registrados.</p>
        ) : (
          <>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '16px' }}>
              <label htmlFor="select-evento-admin" style={{ fontWeight: 600 }}>
                Seleccionar evento:
              </label>
              <select
                id="select-evento-admin"
                value={eventoSeleccionadoId}
                onChange={(e) => setEventoSeleccionadoId(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', minWidth: '240px' }}
              >
                {eventos.map((ev) => (
                  <option key={ev.id} value={String(ev.id)}>
                    #{ev.id} — {ev.titulo} (Cupo: {ev.cupo})
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => cargarInscritos(eventoSeleccionadoId)}
              >
                Actualizar lista
              </button>
            </div>

            {loadingInscritos ? (
              <Spinner />
            ) : !detalleInscritos ? null : (
              <>
                <p className="muted" style={{ marginTop: 0 }}>
                  <strong>Inscritos:</strong> {detalleInscritos.totalInscritos} / {detalleInscritos.cupo} (
                  {detalleInscritos.cupoDisponible} cupos disponibles)
                </p>

                {!detalleInscritos.inscritos || detalleInscritos.inscritos.length === 0 ? (
                  <p className="empty">Este evento todavía no tiene inscritos.</p>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem' }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                          <th style={{ padding: '8px' }}>ID Inscripción</th>
                          <th style={{ padding: '8px' }}>Usuario (UUID)</th>
                          <th style={{ padding: '8px' }}>Estado</th>
                          <th style={{ padding: '8px' }}>Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detalleInscritos.inscritos.map((ins) => (
                          <tr key={ins.id ?? ins.usuarioId} style={{ borderBottom: '1px solid #e2e8f0' }}>
                            <td style={{ padding: '8px' }}>#{ins.id}</td>
                            <td style={{ padding: '8px', fontFamily: 'monospace', fontSize: '0.82rem' }}>
                              {ins.usuarioId}
                            </td>
                            <td style={{ padding: '8px' }}>
                              <span className={`badge ${ins.asistio ? 'badge-ok' : 'badge-off'}`}>
                                {ins.asistio ? 'Asistió' : 'Pendiente'}
                              </span>
                            </td>
                            <td style={{ padding: '8px' }}>
                              <button
                                type="button"
                                className="btn"
                                disabled={busyAsistenciaId === ins.usuarioId}
                                onClick={() => handleToggleAsistencia(ins)}
                              >
                                {busyAsistenciaId === ins.usuarioId
                                  ? 'Guardando...'
                                  : ins.asistio
                                    ? 'Quitar asistencia'
                                    : 'Marcar asistencia'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}