import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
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

    const { data, error } = await supabase
      .from("watchlists")
      .select("*, watchlist_symbols(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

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
    const { name, description } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Watchlist name is required", status: "error" },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("watchlists")
      .insert({ user_id: user.id, name, description } as any)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message, status: "error" },
        { status: 500 },
      );
    }

    return NextResponse.json({ data, status: "success" }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error", status: "error" },
      { status: 500 },
    );
  }
}
