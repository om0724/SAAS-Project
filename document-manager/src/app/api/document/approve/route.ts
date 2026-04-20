import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";

// 🔐 Get user from JWT
async function getUserFromToken() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) return null;

  try {
    return verifyToken(token) as any;
  } catch {
    return null;
  }
}

export async function PUT(req: Request) {
  try {
    const user = await getUserFromToken();

    // 🚫 Must be logged in
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 🚫 Only APPROVER can approve
    if (user.role !== "APPROVER") {
      return NextResponse.json(
        { error: "Only Approver can approve documents" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Document ID required" },
        { status: 400 }
      );
    }

    // 🔎 Check if document exists
    const existing = await prisma.document.findUnique({
      where: { id: Number(id) },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      );
    }

    // ✅ Approve
    const updated = await prisma.document.update({
      where: { id: Number(id) },
      data: { status: "APPROVED" },
    });

    return NextResponse.json(updated);

  } catch (error) {
    return NextResponse.json(
      { error: "Error approving document" },
      { status: 500 }
    );
  }
}

