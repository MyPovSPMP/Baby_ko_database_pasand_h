import { NextRequest, NextResponse } from "next/server";
import { analyzeImage, GeminiError } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }

  const file = formData.get("image");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image uploaded." }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File must be an image." }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const base64Data = Buffer.from(arrayBuffer).toString("base64");

  try {
    const result = await analyzeImage(base64Data, file.type);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof GeminiError) {
      const statusByKind: Record<GeminiError["kind"], number> = {
        busy: 503,
        parse: 502,
        config: 500,
        unknown: 500,
      };
      return NextResponse.json(
        { error: err.message, kind: err.kind },
        { status: statusByKind[err.kind] }
      );
    }
    return NextResponse.json(
      { error: "Something went wrong analyzing the page." },
      { status: 500 }
    );
  }
}
