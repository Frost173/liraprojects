import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET!);

export type SessionPayload = {
  userId: number;
  email: string;
};

export async function crearTokenSesion(
  payload: SessionPayload,
  rememberMe: boolean,
) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(rememberMe ? "30d" : "1d")
    .sign(secret);
}

export async function verificarTokenSesion(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret);

    return payload as SessionPayload;
  } catch {
    return null;
  }
}

export async function obtenerUsuarioActual() {
  const cookieStore = await cookies();

  const token = cookieStore.get("lira_session")?.value;

  if (!token) {
    return null;
  }

  const session = await verificarTokenSesion(token);

  if (!session) {
    return null;
  }

  const usuario = await prisma.usuarios.findUnique({
    where: {
      id_usuario: session.userId,
    },
    select: {
      id_usuario: true,
      nombre_completo: true,
      email: true,
      foto_perfil: true,
      estado: true,
    },
  });

  if (!usuario || usuario.estado !== "ACTIVO") {
    return null;
  }

  return usuario;
}
