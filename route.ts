import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ user: null });
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, email: true, locale: true, theme: true } });
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const data: { locale?: string; theme?: string; name?: string } = {};
  if (body.locale === "uz" || body.locale === "ru") data.locale = body.locale;
  if (body.theme === "dark" || body.theme === "light") data.theme = body.theme;
  if (typeof body.name === "string" && body.name.trim().length >= 2 && body.name.trim().length <= 50) data.name = body.name.trim();
  const user = await prisma.user.update({ where: { id: userId }, data, select: { id: true, name: true, email: true, locale: true, theme: true } });
  return NextResponse.json({ user });
}