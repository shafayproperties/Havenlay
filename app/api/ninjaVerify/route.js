import { NextResponse } from "next/server";
import https from "node:https";
import { updateHost } from "@/lib/hostStore";

function httpsRequest(urlString, method, headers, bodyString, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlString);
    const req = https.request(
      {
        hostname: url.hostname,
        port: 443,
        path: url.pathname + url.search,
        method,
        headers: {
          ...headers,
          ...(bodyString ? { "Content-Length": Buffer.byteLength(bodyString) } : {}),
        },
        timeout: timeoutMs,
      },
      (res) => {
        let raw = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => (raw += chunk));
        res.on("end", () => {
          try {
            resolve({ statusCode: res.statusCode || 0, data: JSON.parse(raw) });
          } catch {
            resolve({ statusCode: res.statusCode || 0, data: { raw } });
          }
        });
      }
    );
    req.on("timeout", () => req.destroy(new Error("Request timed out.")));
    req.on("error", (err) => reject(err));
    if (bodyString) req.write(bodyString);
    req.end();
  });
}

function getBaseUrl() {
  const key = process.env.NINJA_SECRET_KEY || "";
  return key.startsWith("sk_sandbox_")
    ? "https://api.sandbox.ninja.boucloud.io"
    : "https://api.ninja.boucloud.io";
}

export async function POST(request) {
  try {
    const { hostId, fullName, email } = await request.json();

    if (!hostId || !fullName) {
      return NextResponse.json(
        { success: false, error: "Host ID and full name are required." },
        { status: 400 }
      );
    }

    const secretKey = process.env.NINJA_SECRET_KEY;
    const flowId = process.env.NINJA_FLOW_ID;

    if (!secretKey || !flowId) {
      return NextResponse.json(
        { success: false, error: "Verification service is not configured." },
        { status: 500 }
      );
    }

    const nameParts = fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    const payload = {
      customer_name: fullName.trim(),
      customer_email: email || undefined,
      customer_ref: hostId,
      values: {
        first_name: firstName,
        last_name: lastName,
      },
    };

    const res = await httpsRequest(
      `${getBaseUrl()}/api/flows/${flowId}/links`,
      "POST",
      {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      JSON.stringify(payload),
      30000
    );

    if (res.statusCode < 200 || res.statusCode >= 300) {
      console.error("NINJA FLOW LINK FAILED:", res.statusCode, res.data);
      return NextResponse.json(
        { success: false, error: res.data?.message || "Could not start verification." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      verificationId: res.data.id,
      url: res.data.url,
      expiresAt: res.data.expires_at,
    });
  } catch (error) {
    console.error("NINJA VERIFY ERROR:", error);
    return NextResponse.json(
      { success: false, error: "Could not reach the verification service." },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const verificationId = searchParams.get("id");
    if (!verificationId) {
      return NextResponse.json(
        { success: false, error: "Verification ID is required." },
        { status: 400 }
      );
    }

    const secretKey = process.env.NINJA_SECRET_KEY;
    const hostId = searchParams.get("hostId");

    if (!secretKey) {
      return NextResponse.json(
        { success: false, error: "Verification service is not configured." },
        { status: 500 }
      );
    }

    const res = await httpsRequest(
      `${getBaseUrl()}/api/verifications/${verificationId}`,
      "GET",
      {
        Authorization: `Bearer ${secretKey}`,
      },
      null,
      30000
    );

    if (res.statusCode < 200 || res.statusCode >= 300) {
      return NextResponse.json(
        { success: false, error: res.data?.message || "Could not check verification." },
        { status: 502 }
      );
    }

    const data = res.data;
    const outcome = data?.outcome || data?.status || "";
    const verified = outcome === "verified";

    if (hostId && verified) {
      await updateHost(hostId, { identityStatus: "verified" });
    } else if (hostId && (outcome === "face_mismatch" || outcome === "liveness_failed" || outcome === "mismatch")) {
      await updateHost(hostId, { identityStatus: "failed" });
    }

    return NextResponse.json({
      success: verified,
      outcome,
      raw: data,
    });
  } catch (error) {
    console.error("NINJA CHECK ERROR:", error);
    return NextResponse.json(
      { success: false, error: "Could not check verification." },
      { status: 500 }
    );
  }
}