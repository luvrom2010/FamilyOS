
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ActivarNotificaciones from "@/components/ActivarNotificaciones";
import {
  programarRecordatorio,
  cancelarRecordatorio,
} from "@/lib/pushNotifications";

interface Evento {
  id: number;
  titulo: string;
  fecha: string;
  hora: string;
  descripcion: string;
}

const STORAGE_KEY = "familyos-eventos";

export default function AgendaPage() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [titulo, setTitulo] = useState("");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [cargando, setCargando] = useState(true);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    try {
      const guardados = localStorage.getItem(STORAGE_KEY);

      if (guardados) {
        const datos: unknown = JSON.parse(guardados);

        if (Array.isArray(datos)) {
          setEventos(datos);
        }
      }
    } catch (error) {
      console.error("Error al cargar eventos:", error);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (!cargando) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(eventos));
    }
  }, [eventos, cargando]);

  function limpiarFormulario() {
    setTitulo("");
    setFecha("");
    setHora("");
    setDescripcion("");
    setEditandoId(null);
  }

  async function guardarEvento() {
    if (!titulo.trim() || !fecha || !hora) {
      alert("Completa el título, la fecha y la hora.");
      return;
    }

    const fechaEvento = new Date(`${fecha}T${hora}:00`);

    if (
      Number.isNaN(fechaEvento.getTime()) ||
      fechaEvento <= new Date()
    ) {
      alert("Selecciona una fecha y hora futuras.");
      return;
    }

    const evento: Evento = {
      id: editandoId ?? Date.now(),
      titulo: titulo.trim(),
      fecha,
      hora,
      descripcion: descripcion.trim(),
    };

    setGuardando(true);

    try {
      const resultado = await programarRecordatorio(evento);

      setEventos((anteriores) =>
        editandoId !== null
          ? anteriores.map((actual) =>
              actual.id === editandoId ? evento : actual
            )
          : [...anteriores, evento]
      );

      limpiarFormulario();

      if (resultado.scheduled === false) {
        alert(
          "Evento guardado. Como faltan menos de 24 horas, no se programó una notificación."
        );
      } else {
        alert(
          "¡Evento guardado! Tu recordatorio quedó programado para 24 horas antes."
        );
      }
    } catch (error) {
      console.error("Error guardando evento:", error);

      alert(
        error instanceof Error
          ? error.message
          : "No se pudo guardar el evento y programar su recordatorio."
      );
    } finally {
      setGuardando(false);
    }
  }

  function editarEvento(evento: Evento) {
    setEditandoId(evento.id);
    setTitulo(evento.titulo);
    setFecha(evento.fecha);
    setHora(evento.hora);
    setDescripcion(evento.descripcion);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function eliminarEvento(id: number) {
    if (!window.confirm("¿Seguro que deseas eliminar este evento?")) {
      return;
    }

    try {
      await cancelarRecordatorio(id);

      setEventos((anteriores) =>
        anteriores.filter((evento) => evento.id !== id)
      );

      if (editandoId === id) {
        limpiarFormulario();
      }

      alert("Evento eliminado y recordatorio cancelado.");
    } catch (error) {
      console.error("Error cancelando recordatorio:", error);

      alert(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el evento."
      );
    }
  }

  const eventosOrdenados = [...eventos].sort((a, b) =>
    `${a.fecha}T${a.hora}`.localeCompare(`${b.fecha}T${b.hora}`)
  );

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <header className="mb-8">
        <h1 className="mb-4 text-3xl font-bold">
          Mi Agenda
        </h1>

        <Link
          href="/"
          className="inline-block rounded-lg bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-500"
        >
          ← Volver al Dashboard
        </Link>

        <p className="mt-5 text-slate-400">
          Organiza tus citas y actividades.
        </p>

        <div className="mt-5">
          <ActivarNotificaciones />
        </div>
      </header>

      <section className="mb-8 max-w-xl space-y-4 rounded-xl bg-slate-900 p-6">
        <h2 className="text-xl font-semibold">
          {editandoId !== null ? "Editar evento" : "Nuevo evento"}
        </h2>

        <input
          className="w-full rounded-lg bg-slate-800 p-3"
          placeholder="Título del evento"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
        />

        <input
          className="w-full rounded-lg bg-slate-800 p-3"
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
        />

        <input
          className="w-full rounded-lg bg-slate-800 p-3"
          type="time"
          value={hora}
          onChange={(e) => setHora(e.target.value)}
        />

        <textarea
          className="w-full rounded-lg bg-slate-800 p-3"
          placeholder="Descripción (opcional)"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
        />

        <div className="flex flex-wrap gap-3">
          <button
            onClick={guardarEvento}
            disabled={guardando}
            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50"
          >
            {guardando
              ? "Guardando..."
              : editandoId !== null
                ? "Guardar cambios"
                : "Agregar evento"}
          </button>

          {editandoId !== null && (
            <button
              onClick={limpiarFormulario}
              disabled={guardando}
              className="rounded-lg bg-slate-700 px-5 py-3 hover:bg-slate-600 disabled:opacity-50"
            >
              Cancelar
            </button>
          )}
        </div>
      </section>

      <section className="max-w-xl space-y-4">
        <h2 className="text-xl font-semibold">
          Mis eventos ({eventos.length})
        </h2>

        {cargando ? (
          <p className="text-slate-400">
            Cargando eventos...
          </p>
        ) : eventosOrdenados.length === 0 ? (
          <p className="text-slate-400">
            Todavía no tienes eventos.
          </p>
        ) : (
          eventosOrdenados.map((evento) => (
            <article
              key={evento.id}
              className="rounded-xl bg-slate-900 p-5"
            >
              <h3 className="text-lg font-bold">
                {evento.titulo}
              </h3>

              <p className="text-slate-300">
                {evento.fecha} · {evento.hora}
              </p>

              {evento.descripcion && (
                <p className="my-2 text-slate-400">
                  {evento.descripcion}
                </p>
              )}

              <div className="mt-4 flex gap-4">
                <button
                  onClick={() => editarEvento(evento)}
                  className="text-sm text-blue-400 hover:text-blue-300"
                >
                  Editar
                </button>

                <button
                  onClick={() => eliminarEvento(evento.id)}
                  className="text-sm text-red-400 hover:text-red-300"
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}


