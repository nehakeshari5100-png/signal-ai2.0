import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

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
    const type = searchParams.get("type");
    const limit = parseInt(searchParams.get("limit") || "20");

    const { data: analysisHistory, error: analysisError } = await supabase
      .from("analysis_reports")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (analysisError) {
      return NextResponse.json(
        { error: analysisError.message, status: "error" },
        { status: 500 },
      );
    }

    let scans = null;

    if (!type || type === "scan") {
      const { data: scanHistory, error: scanError } = await supabase
        .from("scan_results")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(limit);

      if (scanError) {
        return NextResponse.json(
          { error: scanError.message, status: "error" },
          { status: 500 },
        );
      }

      scans = scanHistory;
    }

    const history = {
      analysis: analysisHistory,
      scans,
    };

    return NextResponse.json({ data: history, status: "success" });
  } catch {
    return NextResponse.json(
      { error: "Internal server error", status: "error" },
      { status: 500 },
    );
  }
}
