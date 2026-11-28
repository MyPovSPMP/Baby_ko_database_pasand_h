import { NextRequest, NextResponse } from "next/server";
import { askDoubt, GeminiError } from "@/lib/gemini";
import type { AnalysisResult, ChatMessage } from "@/components/studylens/types";

interface DoubtRequestBody {
  pageContext: AnalysisResult;
  question: string;
  history?: ChatMessage[];
}

export async function POST(req: NextRequest) {
  let body: DoubtRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!body.pageContext || typeof body.question !== "string" || !body.question.trim()) {
    return NextResponse.json({ error: "A pageContext and question are required." }, { status: 400 });
  }

  try {
    const answer = await askDoubt(body.pageContext, body.question, body.history ?? []);
    return NextResponse.json({ answer });
  } catch (err) {
    if (err instanceof GeminiError) {
      const statusByKind: Record<GeminiError["kind"], number> = {
        busy: 503,
        parse: 502,
        config: 500,
        unknown: 500,
      };
      return NextResponse.json({ error: err.message, kind: err.kind }, { status: statusByKind[err.kind] });
    }
    return NextResponse.json({ error: "Something went wrong answering the question." }, { status: 500 });
  }
}
