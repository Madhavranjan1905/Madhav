import { client } from "@/lib/gemini";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { text, targetLanguage } = await req.json();
    
    const prompt = `Translate the following text to ${targetLanguage}. Provide only the translated text, no other commentary:\n\n${text}`;
    
    const response = await client.models.generateContent({
      model: "gemini-1.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });
    
    const translatedText = response.candidates?.[0]?.content?.parts?.[0]?.text || "Translation failed";
    
    return NextResponse.json({ translatedText });
  } catch (error) {
    console.error("Translation error:", error);
    return NextResponse.json({ error: "Failed to translate" }, { status: 500 });
  }
}
