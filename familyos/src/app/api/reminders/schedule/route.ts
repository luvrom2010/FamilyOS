
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { eventId, title, eventDateTime, action } = body;

    if (
      typeof eventId !== "string" ||
      !eventId.trim()
    ) {
      return NextResponse.json(
        { error: "ID del evento inválido." },
        { status: 400 }
      );
    }

    // Cancelar recordatorio cuando se elimina un evento
    if (action === "cancel") {
      const { error } = await supabaseAdmin
        .from("reminder_jobs")
        .update({ status: "cancelled" })
        .eq("event_id", eventId);

      if (error) throw error;

      return NextResponse.json({ success: true });
    }

    if (
      typeof title !== "string" ||
      typeof eventDateTime !== "string"
    ) {
      return NextResponse.json(
        { error: "Datos del evento inválidos." },
        { status: 400 }
      );
    }

    const eventDate = new Date(eventDateTime);
    const scheduledDate = new Date(
      eventDate.getTime() - 24 * 60 * 60 * 1000
    );

    if (
      Number.isNaN(eventDate.getTime()) ||
      eventDate <= new Date()
    ) {
      return NextResponse.json(
        { error: "La fecha del evento debe ser futura." },
        { status: 400 }
      );
    }

    // Si faltan menos de 24 horas, no se programa
    if (scheduledDate <= new Date()) {
      return NextResponse.json({
        success: true,
        scheduled: false,
        message: "El evento ocurre en menos de 24 horas.",
      });
    }

    const { error } = await supabaseAdmin
      .from("reminder_jobs")
      .upsert(
        {
          event_id: eventId,
          event_title: title,
          event_datetime: eventDate.toISOString(),
          reminder_type: "24h",
          scheduled_at: scheduledDate.toISOString(),
          status: "pending",
          sent_at: null,
        },
        { onConflict: "event_id,reminder_type" }
      );

    if (error) throw error;

    return NextResponse.json({
      success: true,
      scheduled: true,
      scheduledAt: scheduledDate.toISOString(),
    });
  } catch (error) {
    console.error("Error programando recordatorio:", error);

    return NextResponse.json(
      { error: "No se pudo programar el recordatorio." },
      { status: 500 }
    );
  }
}
