import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const registerSchema = z.object({
  nombre_completo: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(120),

  email: z.string().trim().email("El correo electrónico no es válido").max(150),

  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),

  dni: z.string().regex(/^\d{8}$/, "El DNI debe tener exactamente 8 dígitos"),

  telefono: z
    .string()
    .regex(/^\d{9}$/, "El teléfono debe tener exactamente 9 dígitos"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const resultado = registerSchema.safeParse(body);

    if (!resultado.success) {
      return NextResponse.json(
        {
          ok: false,
          message: "Datos de registro inválidos",
          errors: resultado.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { nombre_completo, email, password, dni, telefono } = resultado.data;

    const emailNormalizado = email.toLowerCase();

    const usuarioExistente = await prisma.usuarios.findUnique({
      where: {
        email: emailNormalizado,
      },
    });

    if (usuarioExistente) {
      return NextResponse.json(
        {
          ok: false,
          message: "Ya existe una cuenta con este correo electrónico",
        },
        { status: 409 },
      );
    }

    if (dni) {
      const dniExistente = await prisma.usuarios.findUnique({
        where: {
          dni,
        },
      });

      if (dniExistente) {
        return NextResponse.json(
          {
            ok: false,
            message: "Ya existe una cuenta registrada con este DNI",
          },
          { status: 409 },
        );
      }
    }

    const passwordHash = await bcrypt.hash(password, 12);

    console.log("=== DATOS DE REGISTRO ===");
    console.log({
      nombre_completo,
      email: emailNormalizado,
      dni,
      telefono,
    });

    const nuevoUsuario = await prisma.usuarios.create({
      data: {
        nombre_completo,
        email: emailNormalizado,
        password_hash: passwordHash,
        dni: dni.trim(),
        telefono: telefono.trim(),
      },
      select: {
        id_usuario: true,
        nombre_completo: true,
        email: true,
        dni: true,
        telefono: true,
        estado: true,
        fecha_creacion: true,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        message: "Usuario registrado correctamente",
        usuario: nuevoUsuario,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error al registrar usuario:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "Ocurrió un error al registrar el usuario",
      },
      { status: 500 },
    );
  }
}
