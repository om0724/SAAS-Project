import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";
import fs from "fs";
import path from "path";

async function getUserFromToken() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) return null;

  try {
    return verifyToken(token);
  } catch {
    return null;
  }
}

// ==========================
// POST → FILE UPLOAD
// ==========================
export async function POST(req: Request) {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (user.role !== "SUPERADMIN") {
      return NextResponse.json({ error: "Not allowed" }, { status: 403 });
    }

    const formData = await req.formData();

    const title = formData.get("title") as string;
    const file = formData.get("file") as File;

    if (!title || !file) {
      return NextResponse.json(
        { error: "Title and file required" },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create uploads folder if not exists
    const uploadDir = path.join(process.cwd(), "public/uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Unique file name
    const fileName = `${Date.now()}-${file.name}`;
    const filePath = path.join(uploadDir, fileName);

    // Save file
    fs.writeFileSync(filePath, buffer);

    // Save in DB
    const document = await prisma.document.create({
      data: {
        title,
        fileUrl: `/uploads/${fileName}`,
        userId: user.id,
        status: "PENDING",
      },
    });

    return NextResponse.json(document);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// ==========================
// GET → FETCH DOCUMENTS
// ==========================
export async function GET() {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let documents = [];

    if (user.role === "SUPERADMIN") {
      documents = await prisma.document.findMany({
        include: { 
          user: { select: { id: true, name: true, email: true } },
          approvedBy: { select: { id: true, name: true, email: true } }
        },
        orderBy: { createdAt: "desc" },
      });
    } 
    else if (user.role === "APPROVER") {
      documents = await prisma.document.findMany({
        include: { 
          user: { select: { id: true, name: true, email: true } },
          approvedBy: { select: { id: true, name: true, email: true } }
        },
        orderBy: { createdAt: "desc" },
      });
    } 
    else if (user.role === "REQUESTER") {
      documents = await prisma.document.findMany({
        where: { userId: user.id },
        include: { 
          user: { select: { id: true, name: true, email: true } },
          approvedBy: { select: { id: true, name: true, email: true } }
        },
        orderBy: { createdAt: "desc" },
      });
    } 
    else if (user.role === "USER") {
      documents = await prisma.document.findMany({
        where: { status: "APPROVED" },
        include: { 
          user: { select: { id: true, name: true, email: true } },
          approvedBy: { select: { id: true, name: true, email: true } }
        },
        orderBy: { createdAt: "desc" },
      });
    }

    return NextResponse.json(documents);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// ==========================
// PUT → UPDATE / APPROVE / REJECT
// ==========================
export async function PUT(req: Request) {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, title, status } = await req.json();
    const documentId = Number(id);

    const existing = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      );
    }

    // SUPERADMIN full update
    if (user.role === "SUPERADMIN") {
      const updated = await prisma.document.update({
        where: { id: documentId },
        data: { title, status },
      });
      return NextResponse.json(updated);
    }

    // APPROVER → ONLY STATUS (and store approver info if approving)
    if (user.role === "APPROVER") {
      const updateData: any = { status };
      
      // If approving, store approver info
      if (status === "APPROVED") {
        updateData.approvedById = user.id;
        updateData.approvedAt = new Date();
      }
      
      const updated = await prisma.document.update({
        where: { id: documentId },
        data: updateData,
        include: {
          user: { select: { id: true, name: true, email: true } },
          approvedBy: { select: { id: true, name: true, email: true } }
        }
      });
      return NextResponse.json(updated);
    }

    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

// ==========================
// DELETE
// ==========================
export async function DELETE(req: Request) {
  try {
    const user = await getUserFromToken();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Document ID required" },
        { status: 400 }
      );
    }

    const documentId = Number(id);

    const existing = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      );
    }

    // ONLY SUPERADMIN
    if (user.role === "SUPERADMIN") {
      await prisma.document.delete({
        where: { id: documentId },
      });
      return NextResponse.json({ message: "Deleted successfully" });
    }

    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}