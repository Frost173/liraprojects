import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const restablecerSchema = z.object({
  token: z.string().trim().min(32, "El enlace de recuperación no es válido."),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres.")
    .max(128, "La contraseña es demasiado larga."),
});

function hashearToken(tokenPlano: string): string {
  return crypto.createHash("sha256").update(tokenPlano).digest("hex");
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token")?.trim();

    if (!token || token.length < 32) {
      return NextResponse.json(
        { ok: false, message: "El enlace de recuperación no es válido." },
        { status: 400 },
      );
    }

    const tokenHash = hashearToken(token);

    const registro = await prisma.tokensRecuperacion.findUnique({
      where: { token_hash: tokenHash },
      select: {
        estado: true,
        fecha_expiracion: true,
        fecha_uso: true,
        Usuarios: {
          select: {
            estado: true,
          },
        },
      },
    });

    if (
      !registro ||
      registro.estado !== "ACTIVO" ||
      registro.fecha_uso !== null ||
      registro.fecha_expiracion <= new Date() ||
      registro.Usuarios.estado !== "ACTIVO"
    ) {
      return NextResponse.json(
        {
          ok: false,
          message: "El enlace de recuperación es inválido o ha expirado.",
        },
        { status: 400 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error al validar token de recuperación:", error);

    return NextResponse.json(
      { ok: false, message: "No se pudo validar el enlace de recuperación." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validacion = restablecerSchema.safeParse(body);

    if (!validacion.success) {
      return NextResponse.json(
        {
          ok: false,
          message:
            validacion.error.issues[0]?.message ?? "Los datos no son válidos.",
        },
        { status: 400 },
      );
    }

    const { token, password } = validacion.data;
    const tokenHash = hashearToken(token);

    const registro = await prisma.tokensRecuperacion.findUnique({
      where: { token_hash: tokenHash },
      select: {
        id_token: true,
        id_usuario: true,
        estado: true,
        fecha_expiracion: true,
        fecha_uso: true,
        Usuarios: {
          select: {
            estado: true,
          },
        },
      },
    });

    if (
      !registro ||
      registro.estado !== "ACTIVO" ||
      registro.fecha_uso !== null ||
      registro.fecha_expiracion <= new Date() ||
      registro.Usuarios.estado !== "ACTIVO"
    ) {
      return NextResponse.json(
        {
          ok: false,
          message: "El enlace de recuperación es inválido o ha expirado.",
        },
        { status: 400 },
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const ahora = new Date();

    await prisma.$transaction(async (tx) => {
      const actualizado = await tx.tokensRecuperacion.updateMany({
        where: {
          id_token: registro.id_token,
          estado: "ACTIVO",
          fecha_uso: null,
        },
        data: {
          estado: "USADO",
          fecha_uso: ahora,
        },
      });

      if (actualizado.count !== 1) {
        throw new Error("TOKEN_YA_USADO");
      }

      await tx.usuarios.update({
        where: { id_usuario: registro.id_usuario },
        data: {
          password_hash: passwordHash,
          fecha_actualizacion: ahora,
        },
      });

      await tx.tokensRecuperacion.updateMany({
        where: {
          id_usuario: registro.id_usuario,
          estado: "ACTIVO",
        },
        data: {
          estado: "EXPIRADO",
        },
      });
    });

    return NextResponse.json({
      ok: true,
      message: "Tu contraseña se actualizó correctamente. Ya puedes iniciar sesión.",
    });
  } catch (error) {
    if (error instanceof Error && error.message === "TOKEN_YA_USADO") {
      return NextResponse.json(
        {
          ok: false,
          message: "Este enlace ya fue utilizado. Solicita uno nuevo.",
        },
        { status: 400 },
      );
    }

    console.error("Error al restablecer contraseña:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "Ocurrió un error al restablecer tu contraseña.",
      },
      { status: 500 },
    );
  }
}
