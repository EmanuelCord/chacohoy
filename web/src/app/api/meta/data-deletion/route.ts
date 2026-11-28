import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { saveDataDeletionRequest } from "@/lib/db";

function parseSignedRequest(
  signedRequest: string,
  appSecret?: string
): { user_id?: string } | null {
  try {
    const [encodedSig, payload] = signedRequest.split(".", 2);
    if (!encodedSig || !payload) return null;

    if (appSecret) {
      const expectedSig = crypto
        .createHmac("sha256", appSecret)
        .update(payload)
        .digest("base64")
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
      if (encodedSig !== expectedSig) return null;
    }

    const decoded = Buffer.from(
      payload.replace(/-/g, "+").replace(/_/g, "/"),
      "base64"
    ).toString("utf-8");
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  return NextResponse.json({
    ok: true,
    status: "active",
    confirmation_code: code || null,
    deletion_page: "/eliminacion-de-datos",
  });
}

export async function POST(req: NextRequest) {
  const contentType = req.headers.get("content-type") || "";
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://chacohoy.vercel.app"
  ).replace(/\/$/, "");

  let email = "";
  let userId = "";
  let reason = "";
  let source: "web_form" | "meta_callback" = "web_form";

  if (contentType.includes("application/x-www-form-urlencoded")) {
    const formData = await req.formData();
    const signedRequest = String(formData.get("signed_request") || "");
    const parsed = parseSignedRequest(
      signedRequest,
      process.env.META_APP_SECRET
    );
    userId = parsed?.user_id || "meta_user";
    source = "meta_callback";
  } else {
    const body = await req.json();
    if (body.signed_request) {
      const parsed = parseSignedRequest(
        String(body.signed_request),
        process.env.META_APP_SECRET
      );
      userId = parsed?.user_id || "meta_user";
      source = "meta_callback";
    } else {
      email = String(body.email || "");
      userId = String(body.userId || "");
      reason = String(body.reason || "");
    }
  }

  const saved = await saveDataDeletionRequest({
    email,
    userId,
    reason,
    source,
  });

  // Formato oficial requerido por Meta Data Deletion Callback: { url, confirmation_code }
  return NextResponse.json({
    url: `${siteUrl}/eliminacion-de-datos?code=${saved.confirmationCode}`,
    confirmation_code: saved.confirmationCode,
    status: saved.status,
  });
}
