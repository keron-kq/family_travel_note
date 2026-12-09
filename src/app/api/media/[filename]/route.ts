import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import { auth } from "@/lib/auth";
import { storedPhoto } from "@/lib/photo-storage";

export async function GET(
  _request: Request,
  { params }: { params: { filename: string } }
) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return new NextResponse(null, { status: 401 });
  const photo = storedPhoto(params.filename, userId);
  if (!photo) return new NextResponse(null, { status: 404 });
  try {
    const buffer = await readFile(photo.path);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": photo.mime,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return new NextResponse(null, { status: 404 });
    }
    console.error("Photo read failed", error);
    return new NextResponse(null, { status: 500 });
  }
}
