
"use client";

import { useState } from "react";
import Link from "next/link";

const modules = [
  {
    icon: "♥",
    name: "Salud",
    description: "Citas, fórmulas y medicamentos",
    color: "text-pink-500",
    bg: "bg-pink-500/10",
  },
  {
    icon: "▤",
    name: "Documentos",
    description: "Archivos personales y familiares",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  {
    icon: "♧",
    name: "Familia",
    description: "Integrantes y perfiles",
    color: "text-violet-500",
    bg: "bg-violet-500/10",
  },
  {
    icon: "↗",
    name: "Automatizaciones",
    description: "Procesos y tareas automáticas",
    color: "text-teal-500",
    bg: "bg-teal-500/10",
  },
];

export default function Home() {
  const [darkMode, setDarkMode] = useState(true);
  const [menuAbierto, setMenuAbierto] = useState(false);

  const theme = darkMode
    ? {
        page: "bg-slate-950 text-white",
        sidebar: "bg-slate-900 border-slate-800",
        card: "bg-slate-900 border-slate-800",
        secondary: "text-slate-400",
        hover: "hover:bg-slate-800",
      }
    : {
        page: "bg-slate-100 text-slate-900",
        sidebar: "bg-white border-slate-200",
        card: "bg-white border-slate-200",
        secondary: "text-slate-500",
        hover: "hover:bg-slate-100",
      };

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <div className="flex min-h-screen">

        {/* FONDO DEL MENU MOVIL */}
        {menuAbierto && (
          <button
            aria-label="Cerrar menú"
            onClick={() => setMenuAbierto(false)}
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          />
        )}

        {/* MENU LATERAL MOVIL */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r p-6 transition-transform duration-300 lg:hidden ${theme.sidebar} ${
            menuAbierto ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="mb-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-xl font-bold text-white">
                F
              </div>
              <div>
                <h2 className="text-xl font-bold">FamilyOS</h2>
                <p className={`text-xs ${theme.secondary}`}>
                  ORGANIZACIÓN PERSONAL
                </p>
              </div>
            </div>

            <button
              onClick={() => setMenuAbierto(false)}
              className={`rounded-lg p-2 text-xl ${theme.hover}`}
              aria-label="Cerrar menú"
            >
              ✕
            </button>
          </div>

          <p className={`mb-4 text-xs font-semibold uppercase ${theme.secondary}`}>
            Principal
          </p>

          <nav className="space-y-2">
            <Link
              href="/"
              onClick={() => setMenuAbierto(false)}
              className="block rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 font-medium text-white"
            >
              ▦ Página Principal
            </Link>

            <Link
              href="/agenda"
              onClick={() => setMenuAbierto(false)}
              className={`block rounded-xl px-4 py-3 transition ${theme.secondary} ${theme.hover}`}
            >
              ◷ Agenda
            </Link>

            <div className={`rounded-xl px-4 py-3 ${theme.secondary} ${theme.hover}`}>
              ♡ Salud
            </div>

            <div className={`rounded-xl px-4 py-3 ${theme.secondary} ${theme.hover}`}>
              ▤ Documentos
            </div>

            <div className={`rounded-xl px-4 py-3 ${theme.secondary} ${theme.hover}`}>
              ♧ Familia
            </div>

            <div className={`rounded-xl px-4 py-3 ${theme.secondary} ${theme.hover}`}>
              ↗ Automatizaciones
            </div>
          </nav>

          <div className="mt-auto">
            <div className={`rounded-xl border p-4 ${theme.card}`}>
              <p className="font-semibold">FamilyOS</p>
              <p className={`mt-1 text-xs ${theme.secondary}`}>
                Tu espacio personal y familiar.
              </p>
              <p className="mt-3 text-xs text-violet-500">
                Versión 0.1.0
              </p>
            </div>
          </div>
        </aside>

        {/* MENU LATERAL PARA PC */}
        <aside
          className={`hidden w-64 shrink-0 border-r p-6 lg:flex lg:flex-col ${theme.sidebar}`}
        >
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-xl font-bold text-white">
              F
            </div>

            <div>
              <h1 className="text-xl font-bold">FamilyOS</h1>
              <p className={`text-xs ${theme.secondary}`}>
                ORGANIZACIÓN PERSONAL
              </p>
            </div>
          </div>

          <p className={`mb-4 text-xs font-semibold uppercase ${theme.secondary}`}>
            Principal
          </p>

          <nav className="space-y-2">
            <Link
              href="/"
              className="block rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 font-medium text-white"
            >
              ▦ Página Principal
            </Link>

            <Link
              href="/agenda"
              className={`block rounded-xl px-4 py-3 transition ${theme.secondary} ${theme.hover}`}
            >
              ◷ Agenda
            </Link>

            <div className={`rounded-xl px-4 py-3 ${theme.secondary} ${theme.hover}`}>
              ♡ Salud
            </div>

            <div className={`rounded-xl px-4 py-3 ${theme.secondary} ${theme.hover}`}>
              ▤ Documentos
            </div>

            <div className={`rounded-xl px-4 py-3 ${theme.secondary} ${theme.hover}`}>
              ♧ Familia
            </div>

            <div className={`rounded-xl px-4 py-3 ${theme.secondary} ${theme.hover}`}>
              ↗ Automatizaciones
            </div>
          </nav>

          <div className="mt-auto">
            <div className={`rounded-xl border p-4 ${theme.card}`}>
              <p className="font-semibold">FamilyOS</p>
              <p className={`mt-1 text-xs ${theme.secondary}`}>
                Tu espacio personal y familiar.
              </p>
              <p className="mt-3 text-xs text-violet-500">
                Versión 0.1.0
              </p>
            </div>
          </div>
        </aside>

        {/* CONTENIDO PRINCIPAL */}
        <section className="min-w-0 flex-1 p-4 sm:p-8 lg:p-10">

          {/* HEADER */}
          <header className="mb-10 flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
              <button
                onClick={() => setMenuAbierto(true)}
                className={`rounded-xl border p-3 text-xl transition lg:hidden ${theme.card} ${theme.hover}`}
                aria-label="Abrir menú"
                aria-expanded={menuAbierto}
              >
                ☰
              </button>

              <div>
                <p className={`text-xs sm:text-sm ${theme.secondary}`}>
                  FAMILYOS / PRINCIPAL
                </p>

                <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                  Dashboard
                </h2>

                <p className={`mt-1 text-sm ${theme.secondary}`}>
                  Bienvenido a tu centro de control.
                </p>
              </div>
            </div>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`shrink-0 rounded-xl border px-3 py-3 text-xs transition sm:px-4 sm:text-sm ${theme.card} ${theme.hover}`}
              aria-label="Cambiar apariencia"
            >
              {darkMode ? "☀️" : "🌙"}
              <span className="hidden sm:inline">
                {darkMode ? " Modo claro" : " Modo oscuro"}
              </span>
            </button>
          </header>

          {/* INDICADORES */}
          <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <article className={`rounded-2xl border p-5 sm:p-6 ${theme.card}`}>
              <div className="flex items-center justify-between">
                <p className={theme.secondary}>Citas próximas</p>
                <span className="rounded-xl bg-blue-500/10 p-3 text-xl text-blue-500">
                  ◷
                </span>
              </div>

              <h3 className="mt-4 text-4xl font-bold">04</h3>
              <p className={`mt-2 text-sm ${theme.secondary}`}>
                Citas registradas de ejemplo
              </p>
            </article>

            <article className={`rounded-2xl border p-5 sm:p-6 ${theme.card}`}>
              <div className="flex items-center justify-between">
                <p className={theme.secondary}>Tareas pendientes</p>
                <span className="rounded-xl bg-violet-500/10 p-3 text-xl text-violet-500">
                  ✓
                </span>
              </div>

              <h3 className="mt-4 text-4xl font-bold">03</h3>
              <p className={`mt-2 text-sm ${theme.secondary}`}>
                Actividades por completar
              </p>
            </article>
          </div>

          {/* MODULOS */}
          <div className="mb-6">
            <h3 className="text-xl font-bold">
              Módulos de gestión
            </h3>

            <p className={`mt-1 text-sm ${theme.secondary}`}>
              Opciones de organización personal
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {modules.map((module) => (
              <article
                key={module.name}
                className={`rounded-2xl border p-5 transition hover:-translate-y-1 sm:p-6 ${theme.card}`}
              >
                <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${module.bg} ${module.color}`}>
                  {module.icon}
                </div>

                <h4 className="font-semibold">
                  {module.name}
                </h4>

                <p className={`mt-2 text-sm leading-6 ${theme.secondary}`}>
                  {module.description}
                </p>

                <p className="mt-5 text-sm font-medium text-violet-500">
                  Próximamente →
                </p>
              </article>
            ))}
          </div>

          {/* PIE DE PAGINA */}
          <footer className={`mt-12 border-t pt-6 text-center text-xs ${theme.secondary} ${darkMode ? "border-slate-800" : "border-slate-200"}`}>
            FamilyOS © 2026 · Sistema de gestión personal
          </footer>

        </section>
      </div>
    </main>
  );
}



