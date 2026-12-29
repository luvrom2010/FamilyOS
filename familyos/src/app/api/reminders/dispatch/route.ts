
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { setVapidDetails, sendNotification } from "web-push";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("authorization");
    const secret = process.env.CRON_SECRET;

    if (!secret || authorization !== `Bearer ${secret}`) {
      return NextResponse.json(
        { error: "No autorizado." },
        { status: 401 }
      );
    }

    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    const subject = process.env.VAPID_SUBJECT;

    if (!publicKey || !privateKey || !subject) {
      throw new Error("Faltan las claves VAPID.");
    }

    setVapidDetails(subject, publicKey, privateKey);

    const ahora = new Date().toISOString();

    const { data: recordatorios, error } = await supabaseAdmin
      .from("reminder_jobs")
      .select("*")
      .eq("status", "pending")
      .eq("reminder_type", "24h")
      .lte("scheduled_at", ahora)
      .limit(100);

    if (error) throw error;

    let enviados = 0;

    for (const recordatorio of recordatorios ?? []) {
      const { data: suscripciones, error: errorSuscripciones } =
        await supabaseAdmin
          .from("push_subscriptions")
          .select("*");

      if (errorSuscripciones) {
        console.error(errorSuscripciones);
        continue;
      }

      let huboError = false;

      for (const suscripcion of suscripciones ?? []) {
        try {
          await sendNotification(
            {
              endpoint: suscripcion.endpoint,
              keys: {
                p256dh: suscripcion.p256dh,
                auth: suscripcion.auth,
              },
            },
            JSON.stringify({
              title: "Recordatorio de FamilyOS",
              body: `Mañana tienes: ${recordatorio.event_title}`,
              url: "/agenda",
            })
          );
        } catch (error) {
          console.error("Error enviando push:", error);
          huboError = true;

          const statusCode = (
            error as { statusCode?: number }
          ).statusCode;

          if (statusCode === 404 || statusCode === 410) {
            await supabaseAdmin
              .from("push_subscriptions")
              .delete()
              .eq("endpoint", suscripcion.endpoint);
          }
        }
      }

      if (!huboError) {
        const { error: errorActualizacion } = await supabaseAdmin
          .from("reminder_jobs")
          .update({
            status: "sent",
            sent_at: new Date().toISOString(),
          })
          .eq("id", recordatorio.id)
          .eq("status", "pending");

        if (!errorActualizacion) enviados++;
      }
    }

    return NextResponse.json({
      success: true,
      enviados,
    });
  } catch (error) {
    console.error("Error procesando recordatorios:", error);

    return NextResponse.json(
      { error: "No se pudieron procesar los recordatorios." },
      { status: 500 }
    );
  }
}
