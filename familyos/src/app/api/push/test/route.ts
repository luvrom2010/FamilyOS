
import { NextResponse } from "next/server";
import { setVapidDetails, sendNotification } from "web-push";

export async function POST(request: Request) {
  try {
    if (process.env.NODE_ENV !== "development") {
      return NextResponse.json(
        { error: "Ruta disponible solo en desarrollo." },
        { status: 403 }
      );
    }

    const subscription = await request.json();

    if (
      typeof subscription?.endpoint !== "string" ||
      typeof subscription?.keys?.p256dh !== "string" ||
      typeof subscription?.keys?.auth !== "string"
    ) {
      return NextResponse.json(
        { error: "Suscripción inválida." },
        { status: 400 }
      );
    }

    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    const subject = process.env.VAPID_SUBJECT;

    if (!publicKey || !privateKey || !subject) {
      return NextResponse.json(
        { error: "Faltan las claves VAPID." },
        { status: 500 }
      );
    }

    setVapidDetails(subject, publicKey, privateKey);

    await sendNotification(
      subscription,
      JSON.stringify({
        title: "FamilyOS",
        body: "¡Tu primera notificación push funciona!",
        url: "/agenda",
      })
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error enviando notificación:", error);

    return NextResponse.json(
      { error: "No se pudo enviar la notificación." },
      { status: 500 }
    );
  }
}
