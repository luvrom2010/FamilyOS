
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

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

  function guardarEvento() {
    if (!titulo.trim() || !fecha || !hora) {
      alert("Completa el título, la fecha y la hora.");
      return;
    }

    if (editandoId !== null) {
      setEventos((anteriores) =>
        anteriores.map((evento) =>
          evento.id === editandoId
            ? {
                ...evento,
                titulo: titulo.trim(),
                fecha,
                hora,
                descripcion: descripcion.trim(),
              }
            : evento
        )
      );
    } else {
      const nuevoEvento: Evento = {
        id: Date.now(),
        titulo: titulo.trim(),
        fecha,
        hora,
        descripcion: descripcion.trim(),
      };

      setEventos((anteriores) => [...anteriores, nuevoEvento]);
    }

    limpiarFormulario();
  }

  function editarEvento(evento: Evento) {
    setEditandoId(evento.id);
    setTitulo(evento.titulo);
    setFecha(evento.fecha);
    setHora(evento.hora);
    setDescripcion(evento.descripcion);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function eliminarEvento(id: number) {
    if (!window.confirm("¿Seguro que deseas eliminar este evento?")) {
      return;
    }

    setEventos((anteriores) =>
      anteriores.filter((evento) => evento.id !== id)
    );

    if (editandoId === id) {
      limpiarFormulario();
    }
  }

  const eventosOrdenados = [...eventos].sort((a, b) =>
    `${a.fecha}T${a.hora}`.localeCompare(`${b.fecha}T${b.hora}`)
  );

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">

      {/* ENCABEZADO */}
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
      </header>

      {/* FORMULARIO */}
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
            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
          >
            {editandoId !== null ? "Guardar cambios" : "Agregar evento"}
          </button>

          {editandoId !== null && (
            <button
              onClick={limpiarFormulario}
              className="rounded-lg bg-slate-700 px-5 py-3 hover:bg-slate-600"
            >
              Cancelar
            </button>
          )}
        </div>
      </section>

      {/* LISTA DE EVENTOS */}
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
