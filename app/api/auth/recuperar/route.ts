import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const recuperarSchema = z.object({
  email: z.string().trim().email("Ingresa un correo electrónico válido."),
  dni: z.string().trim().regex(/^\d{8}$/, "El DNI debe contener 8 dígitos."),
  telefono: z
    .string()
    .trim()
    .regex(/^\d{9}$/, "El teléfono debe contener 9 dígitos."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validacion = recuperarSchema.safeParse(body);

    if (!validacion.success) {
      return NextResponse.json(
        {
          ok: false,
          message:
            validacion.error.issues[0]?.message ??
            "Verifica los datos ingresados.",
        },
        { status: 400 },
      );
    }

    const email = validacion.data.email.toLowerCase();
    const { dni, telefono } = validacion.data;

    const usuario = await prisma.usuarios.findUnique({
      where: { email },
      select: {
        id_usuario: true,
        dni: true,
        telefono: true,
        estado: true,
      },
    });

    if (
      !usuario ||
      usuario.estado !== "ACTIVO" ||
      usuario.dni?.trim() !== dni ||
      usuario.telefono?.trim() !== telefono
    ) {
      return NextResponse.json(
        {
          ok: false,
          message: "Los datos ingresados no coinciden con ninguna cuenta activa.",
        },
        { status: 400 },
      );
    }

    const tokenPlano = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto
      .createHash("sha256")
      .update(tokenPlano)
      .digest("hex");

    const fechaExpiracion = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos

    await prisma.$transaction(async (tx) => {
      await tx.tokensRecuperacion.updateMany({
        where: {
          id_usuario: usuario.id_usuario,
          estado: "ACTIVO",
        },
        data: {
          estado: "EXPIRADO",
        },
      });

      await tx.tokensRecuperacion.create({
        data: {
          id_usuario: usuario.id_usuario,
          token_hash: tokenHash,
          fecha_expiracion: fechaExpiracion,
          estado: "ACTIVO",
        },
      });
    });

    return NextResponse.json({
      ok: true,
      message: "Identidad verificada. Ahora puedes crear una nueva contraseña.",
      token: tokenPlano,
    });
  } catch (error) {
    console.error("Error en solicitud de recuperación:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "Ocurrió un error al verificar tus datos.",
      },
      { status: 500 },
    );
  }
}
