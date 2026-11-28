import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAuthSessionContext } from "@/lib/supabase/session";

export async function GET() {
  const ctx = await getAuthSessionContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ profile: ctx.profile });
}

interface ProfileBody {
  fullName?: string;
  phone?: string;
  district?: string;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  assemblyConstituency?: string;
  panchayatArea?: string;
  pincode?: string;
  affiliationType?: string;
  organizationName?: string;
  workStatus?: string;
  profession?: string;
  companyName?: string;
  workLocation?: string;
  previousWork?: string;
  pastFieldWork?: string[];
  paymentCompleted?: boolean;
  paymentReference?: string;
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as ProfileBody;

    const corePayload: Record<string, unknown> = {
      id: user.id,
      email: user.email ?? "",
      updated_at: new Date().toISOString(),
    };

    if (typeof body.fullName === "string" && body.fullName.trim()) {
      corePayload.full_name = body.fullName.trim();
    } else {
      const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
      corePayload.full_name =
        (typeof meta.full_name === "string" && meta.full_name.trim()) ||
        (typeof meta.name === "string" && meta.name.trim()) ||
        user.email?.split("@")[0] ||
        "Member";
    }

    if (typeof body.phone === "string" && body.phone.trim()) corePayload.phone = body.phone.trim();
    if (typeof body.district === "string" && body.district.trim()) corePayload.district = body.district.trim();
    if (typeof body.paymentCompleted === "boolean") corePayload.payment_completed = body.paymentCompleted;
    if (typeof body.paymentReference === "string") {
      corePayload.payment_reference = body.paymentReference.trim() || null;
    }

    const extendedFields: Record<string, unknown> = {};
    const strMap: [keyof ProfileBody, string][] = [
      ["dateOfBirth", "date_of_birth"],
      ["gender", "gender"],
      ["bloodGroup", "blood_group"],
      ["assemblyConstituency", "assembly_constituency"],
      ["panchayatArea", "panchayat_area"],
      ["pincode", "pincode"],
      ["affiliationType", "affiliation_type"],
      ["organizationName", "organization_name"],
      ["workStatus", "work_status"],
      ["profession", "profession"],
      ["companyName", "company_name"],
      ["workLocation", "work_location"],
      ["previousWork", "previous_work"],
    ];

    for (const [bodyKey, dbKey] of strMap) {
      const v = body[bodyKey];
      if (typeof v === "string") {
        extendedFields[dbKey] = v.trim() || null;
      }
    }
    if (Array.isArray(body.pastFieldWork)) {
      extendedFields.past_field_work = body.pastFieldWork.filter((x) => typeof x === "string" && x.trim());
    }

    // Persist in auth user_metadata so details are always preserved even before schema migration
    await supabase.auth.updateUser({
      data: {
        ...(corePayload.full_name ? { full_name: corePayload.full_name } : {}),
        ...(corePayload.phone ? { phone: corePayload.phone } : {}),
        ...(corePayload.district ? { district: corePayload.district } : {}),
        ...extendedFields,
      },
    });

    const admin = createAdminClient();
    let { data, error } = await admin
      .from("profiles")
      .upsert({ ...corePayload, ...extendedFields }, { onConflict: "id" })
      .select("*")
      .maybeSingle();

    // Graceful fallback if new columns haven't been added to public.profiles yet
    if (error && error.message?.includes("column")) {
      const retry = await admin
        .from("profiles")
        .upsert(corePayload, { onConflict: "id" })
        .select("id, email, full_name, phone, district, payment_completed, payment_reference")
        .maybeSingle();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      if (error.code === "42P01" || error.code === "PGRST205" || error.code === "42501") {
        return NextResponse.json({
          ok: true,
          schemaPending: true,
          message: "Saved to auth metadata. Run the SQL files in supabase/schemas/ to persist database profiles.",
        });
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, profile: data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save profile" },
      { status: 500 }
    );
  }
}
