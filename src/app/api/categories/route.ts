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
    .from("categories")
    .select("*")
    .eq("user_id", user.id)
    .order("name", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? [] });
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
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const type = body.type === "income" ? "income" : body.type === "expense" ? "expense" : null;
    const color = typeof body.color === "string" && body.color ? body.color : "#10b981";
    const icon = typeof body.icon === "string" && body.icon ? body.icon : "tag";
    const parentId = typeof body.parent_id === "string" && body.parent_id ? body.parent_id : null;

    if (!name || !type) {
      return NextResponse.json(
        { error: "Nama dan tipe kategori wajib diisi." },
        { status: 400 }
      );
    }

    const { error } = await supabase.from("categories").insert({
      user_id: user.id,
      parent_id: parentId,
      name,
      type,
      color,
      icon,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal menambahkan kategori." },
      { status: 500 }
    );
  }
}
