import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized", status: "error" },
        { status: 401 },
      );
    }

    const body = await request.json();
    const { symbols, scan_config } = body;

    if (!symbols || !Array.isArray(symbols) || symbols.length === 0) {
      return NextResponse.json(
        { error: "Symbols array is required", status: "error" },
        { status: 400 },
      );
    }

    return NextResponse.json({
      data: { job_id: crypto.randomUUID(), symbols, status: "scanning" },
      status: "success",
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error", status: "error" },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized", status: "error" },
        { status: 401 },
      );
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "20");

    const { data, error } = await supabase
      .from("scan_results")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      return NextResponse.json(
        { error: error.message, status: "error" },
        { status: 500 },
      );
    }

    return NextResponse.json({ data, status: "success" });
  } catch {
    return NextResponse.json(
      { error: "Internal server error", status: "error" },
      { status: 500 },
    );
  }
}
