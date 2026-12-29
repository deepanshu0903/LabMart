// Reads handwritten prescriptions using Google Gemini's free tier.
// The API key stays on the server (never sent to the browser).
//
// Needs in .env.local:
//   GEMINI_API_KEY=your_free_key_from_aistudio.google.com
// Optional:
//   GEMINI_MODEL=gemini-3.1-flash-lite   (change this if Google renames models)

import { NextRequest, NextResponse } from "next/server";
import {currentAccount,sameOrigin,reply} from "@/lib/session";
import {query} from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if(!sameOrigin(request))return reply({message:"Invalid origin."},403);
  if(Number(request.headers.get("content-length")||0)>4500000)return reply({message:"Image too large."},413);
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "not_configured", message: "Handwriting reader is not set up. Add GEMINI_API_KEY to .env.local." },
      { status: 501 }
    );
  }

  try {
    const user=await currentAccount(request);
    if(!user)return reply({message:"Sign in before using cloud handwriting assistance."},401);
    const form = await request.formData();
    if(form.get("consent")!=="yes")return reply({message:"Explicit consent required."},400);
    const file = form.get("image");
    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "no_image", message: "No image received." }, { status: 400 });
    }

    const imageFile = file as File;
    if (imageFile.size > 4 * 1024 * 1024) {
      return NextResponse.json({ error: "too_big", message: "Image is too large (max 4 MB)." }, { status: 413 });
    }

    const buf=Buffer.from(await imageFile.arrayBuffer());
    if(imageFile.type!=="image/jpeg"||buf[0]!==255||buf[1]!==216||buf[2]!==255)return reply({message:"Upload a valid JPEG image."},400);
    const bucket=Math.floor(Date.now()/3600000);
    const [attempt]=await query("INSERT INTO auth_attempts(key,bucket,count) VALUES (?,?,1) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN auth_attempts.bucket=excluded.bucket THEN auth_attempts.count+1 ELSE 1 END,bucket=excluded.bucket RETURNING count",["ocr:"+user.id,bucket]);
    if(attempt.count>5)return reply({message:"Handwriting request limit reached. Try later."},429);
    const base64 = buf.toString("base64");
    const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";

    const prompt =
      "This is a photo of a medical prescription or lab/scan request. " +
      "Copy ALL the text exactly as written, including handwriting. " +
      "Write one line per item. Do not explain, do not add anything that is not visible, " +
      "and do not guess unclear words: write [unclear] instead. " +
      "Skip patient names, phone numbers and addresses. Output plain text only.";

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent",
      {
        signal:AbortSignal.timeout(25000),
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: imageFile.type || "image/jpeg", data: base64 } },
              ],
            },
          ],
          generationConfig: { temperature: 0 },
        }),
      }
    );

    if (!response.ok) {
      console.error("[HANDWRITING] Gemini error", response.status);
      const message =
        response.status === 429
          ? "Free handwriting limit reached for now. Try again in a minute."
          : "Handwriting service error (" + response.status + "). Check GEMINI_API_KEY and GEMINI_MODEL.";
      return NextResponse.json({ error: "gemini_failed", message: message }, { status: 502 });
    }

    const data = await response.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const text = parts.map((p: any) => p.text || "").join("\n").trim();

    return NextResponse.json({ text: text });
  } catch (err: any) {
    console.error("[HANDWRITING] failed");
    return NextResponse.json({ error: "failed", message: "Could not read the handwriting." }, { status: 500 });
  }
}
