import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("category_budgets")
    .select("*")
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? [] });
}

export async function PUT(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const categoryId =
      typeof body.category_id === "string" ? body.category_id : "";
    const monthlyLimit = Number(body.monthly_limit);

    if (!categoryId || !Number.isFinite(monthlyLimit) || monthlyLimit <= 0) {
      return NextResponse.json(
        { error: "Kategori dan batas anggaran (> 0) wajib diisi." },
        { status: 400 }
      );
    }

    const { error } = await supabase.from("category_budgets").upsert(
      {
        user_id: user.id,
        category_id: categoryId,
        monthly_limit: monthlyLimit,
      },
      { onConflict: "user_id,category_id" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan anggaran." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get("category_id");

  if (!categoryId) {
    return NextResponse.json(
      { error: "Parameter category_id wajib diisi." },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("category_budgets")
    .delete()
    .eq("user_id", user.id)
    .eq("category_id", categoryId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
