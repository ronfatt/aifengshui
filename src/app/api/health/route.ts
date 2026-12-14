import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const mode = process.env.NEXT_PUBLIC_APP_MODE || "demo";
  const hasSupabaseUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasSupabaseAnon = Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const hasServiceRole = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const paymentProvider = process.env.PAYMENT_GATEWAY_PROVIDER || "mock";

  return NextResponse.json({
    ok: true,
    service: "fujing-membership-platform",
    version: "2.0.0",
    mode,
    readiness: {
      supabaseConfigured: hasSupabaseUrl && hasSupabaseAnon && hasServiceRole,
      paymentGatewayProvider: paymentProvider,
      productionReady:
        mode === "production" &&
        hasSupabaseUrl &&
        hasSupabaseAnon &&
        hasServiceRole &&
        paymentProvider !== "mock"
    },
    timestamp: new Date().toISOString()
  });
}
