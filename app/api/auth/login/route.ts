import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { crearTokenSesion } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().trim().email("El correo electrónico no es válido"),

  password: z.string().min(1, "La contraseña es obligatoria"),

  rememberMe: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const resultado = loginSchema.safeParse(body);

    if (!resultado.success) {
      return NextResponse.json(
        {
          ok: false,
          message: "Correo o contraseña inválidos",
        },
        { status: 400 },
      );
    }

    const email = resultado.data.email.toLowerCase();
    const password = resultado.data.password;
    const rememberMe = resultado.data.rememberMe;

    const usuario = await prisma.usuarios.findUnique({
      where: {
        email,
      },
    });

    if (!usuario) {
      return NextResponse.json(
        {
          ok: false,
          message: "Correo o contraseña incorrectos",
        },
        { status: 401 },
      );
    }

    if (usuario.estado !== "ACTIVO") {
      return NextResponse.json(
        {
          ok: false,
          message: "Tu cuenta no se encuentra activa",
        },
        { status: 403 },
      );
    }

    const passwordCorrecta = await bcrypt.compare(
      password,
      usuario.password_hash,
    );

    if (!passwordCorrecta) {
      return NextResponse.json(
        {
          ok: false,
          message: "Correo o contraseña incorrectos",
        },
        { status: 401 },
      );
    }

    await prisma.usuarios.update({
      where: {
        id_usuario: usuario.id_usuario,
      },
      data: {
        ultimo_acceso: new Date(),
      },
    });

    const token = await crearTokenSesion(
      {
        userId: usuario.id_usuario,
        email: usuario.email,
      },
      rememberMe,
    );

    const response = NextResponse.json({
      ok: true,
      message: "Inicio de sesión correcto",
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre_completo: usuario.nombre_completo,
        email: usuario.email,
        foto_perfil: usuario.foto_perfil,
      },
    });

    response.cookies.set("lira_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    console.error("Error al iniciar sesión:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "Ocurrió un error al iniciar sesión",
      },
      { status: 500 },
    );
  }
}
