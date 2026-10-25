import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // 1. Anti-Bot Honeypot Guard: If '_hp' field is populated, silently drop
    if (body._hp && String(body._hp).trim().length > 0) {
      return NextResponse.json({ success: true, message: "Enquiry received." });
    }

    const { full_name, email, phone, company_name, service_requested, message } = body;

    // 2. Server-side validation
    if (!full_name || !email) {
      return NextResponse.json(
        { error: "Full name and email are mandatory." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    // 3. Check for local dev preview mode
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl.includes("placeholder")) {
      return NextResponse.json(
        {
          success: true,
          mode: "preview_simulation",
          enquiry_id: `enq-sim-${Date.now()}`,
          message: "Enquiry validated successfully. (Running in Local Preview Mode until live Supabase credentials are configured).",
        },
        {
          status: 201,
          headers: {
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    }

    // 4. Live Database Insertion via Supabase
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("enquiries")
      .insert({
        full_name: full_name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone ? phone.trim() : null,
        company_name: company_name ? company_name.trim() : null,
        service_requested: service_requested || "General Advisory",
        message: message ? message.trim() : null,
        source: "public_website",
        status: "unread",
      })
      .select()
      .single();

    if (error) {
      console.error("[Enquiry Ingestion Error]", error);
      return NextResponse.json(
        { error: "Unable to record enquiry at this time." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        enquiry_id: data?.id,
        message: "Enquiry registered securely with Trust Trio Operations Console.",
      },
      {
        status: 201,
        headers: {
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (err) {
    console.error("[Enquiry API Handler Exception]", err);
    return NextResponse.json(
      { error: "Internal server error processing enquiry." },
      { status: 500 }
    );
  }
}
