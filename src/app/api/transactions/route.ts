import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const start = searchParams.get("start");
  const end = searchParams.get("end");
  const includeCarryOver = searchParams.get("includeCarryOver") === "1";

  if (!start || !end) {
    return NextResponse.json(
      { error: "Parameter start dan end wajib diisi." },
      { status: 400 }
    );
  }

  const txQuery = supabase
    .from("transactions")
    .select("*, category:categories(id, parent_id, name, color, icon, type)")
    .eq("user_id", user.id)
    .gte("occurred_at", start)
    .lte("occurred_at", end)
    .order("occurred_at", { ascending: false });

  if (!includeCarryOver) {
    const { data, error } = await txQuery;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ data: data ?? [] });
  }

  const carryOverQuery = supabase
    .from("transactions")
    .select("type, amount")
    .eq("user_id", user.id)
    .lt("occurred_at", start);

  const [{ data, error }, { data: prevRows, error: prevError }] =
    await Promise.all([txQuery, carryOverQuery]);

  if (error || prevError) {
    return NextResponse.json(
      { error: (error ?? prevError)?.message ?? "Gagal memuat transaksi." },
      { status: 500 }
    );
  }

  let carryOver = 0;
  for (const row of prevRows ?? []) {
    const amt = Number(row.amount);
    carryOver += row.type === "income" ? amt : -amt;
  }

  return NextResponse.json({ data: data ?? [], carryOver });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const type = body.type === "income" ? "income" : body.type === "expense" ? "expense" : null;
    const amount = Number(body.amount);
    const categoryId = typeof body.category_id === "string" && body.category_id ? body.category_id : null;
    const occurredAt = typeof body.occurred_at === "string" ? body.occurred_at : "";
    const note = typeof body.note === "string" && body.note.trim() ? body.note.trim() : null;

    if (!type || !Number.isFinite(amount) || amount <= 0 || !occurredAt) {
      return NextResponse.json(
        { error: "Data transaksi tidak valid." },
        { status: 400 }
      );
    }

    const { error } = await supabase.from("transactions").insert({
      user_id: user.id,
      type,
      amount,
      category_id: categoryId,
      occurred_at: occurredAt,
      note,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan transaksi." },
      { status: 500 }
    );
  }
}
