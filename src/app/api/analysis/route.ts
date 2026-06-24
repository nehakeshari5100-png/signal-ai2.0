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
    const { symbol, analysis_type, time_frame } = body;

    if (!symbol || !analysis_type) {
      return NextResponse.json(
        { error: "Missing required fields", status: "error" },
        { status: 400 },
      );
    }

    return NextResponse.json({
      data: { id: crypto.randomUUID(), symbol, analysis_type, status: "pending" },
      status: "success",
    });
  } catch (error) {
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
    const symbol = searchParams.get("symbol");
    const limit = parseInt(searchParams.get("limit") || "10");

    let query = supabase
      .from("analysis_reports")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (symbol) {
      query = query.eq("symbol", symbol.toUpperCase());
    }

    const { data, error } = await query;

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
