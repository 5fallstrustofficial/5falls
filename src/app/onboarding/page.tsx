"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowRight, AlertCircle } from "lucide-react";
import AuthSplitShell from "@/components/AuthSplitShell";
import MemberDetailsFormFields, {
  type MemberFormValues,
} from "@/components/MemberDetailsFormFields";
import { useLanguage } from "@/context/LanguageContext";

const INITIAL_VALUES: MemberFormValues = {
  fullName: "",
  phone: "",
  email: "",
  dateOfBirth: "",
  gender: "",
  bloodGroup: "",
  district: "",
  assemblyConstituency: "",
  panchayatArea: "",
  pincode: "",
  affiliationType: "",
  organizationName: "",
  workStatus: "",
  profession: "",
  companyName: "",
  workLocation: "",
  previousWork: "",
  pastFieldWork: [],
};

export default function OnboardingPage() {
  const router = useRouter();
  const { isTamil } = useLanguage();

  const [values, setValues] = useState<MemberFormValues>(INITIAL_VALUES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFieldChange = <K extends keyof MemberFormValues>(
    key: K,
    value: MemberFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await fetch("/api/auth/profile");
        if (res.status === 401) {
          router.replace("/login");
          return;
        }
        if (res.ok) {
          const { profile } = (await res.json()) as {
            profile?: {
              email?: string;
              full_name?: string;
              phone?: string | null;
              district?: string | null;
              assembly_constituency?: string | null;
              panchayat_area?: string | null;
              payment_completed?: boolean;
            };
          };
          if (profile) {
            setValues((prev) => ({
              ...prev,
              email: profile.email || prev.email,
              fullName: profile.full_name || prev.fullName,
              phone: profile.phone || prev.phone,
              district: profile.district || prev.district,
              assemblyConstituency: profile.assembly_constituency || prev.assemblyConstituency,
              panchayatArea: profile.panchayat_area || prev.panchayatArea,
            }));
            if (profile.phone && profile.district && profile.assembly_constituency && profile.panchayat_area) {
              router.replace(profile.payment_completed ? "/dashboard" : "/register/payment");
              return;
            }
          }
        }
      } catch {
        // Ignore transient fetch errors
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanedPhone = values.phone.replace(/[^\d+]/g, "");
    if (cleanedPhone.length < 10) {
      setError(
        isTamil
          ? "சரியான 10 இலக்க தொலைபேசி எண்ணை உள்ளிடவும்."
          : "Please enter a valid 10-digit mobile number."
      );
      return;
    }

    if (!values.district || !values.assemblyConstituency.trim() || !values.panchayatArea.trim()) {
      setError(
        isTamil
          ? "மாவட்டம், சட்டமன்றத் தொகுதி மற்றும் பஞ்சாயத்து / பகுதி ஆகியவற்றை நிரப்பவும்."
          : "Please fill District, Assembly Constituency, and Panchayat / Area."
      );
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          fullName: values.fullName.trim(),
          phone: cleanedPhone,
        }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Could not save profile.");
        setSaving(false);
        return;
      }

      router.push("/register/payment");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile.");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f9fafb] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AuthSplitShell
      title={isTamil ? "உங்கள் விவரங்களை நிறைவு செய்க" : "Complete your profile"}
      subtitle={
        isTamil
          ? "தொடர்வதற்கு உங்கள் தனிப்பட்ட மற்றும் இருப்பிட விவரங்களைச் சேர்க்கவும்"
          : "Please fill in your member details before proceeding"
      }
    >
      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <MemberDetailsFormFields
          values={values}
          onChange={handleFieldChange}
          emailReadOnly={Boolean(values.email)}
          emailRequired={false}
        />

        <button
          type="submit"
          disabled={saving}
          className="w-full pill-primary h-11 text-sm gap-2 shadow-sm disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <ArrowRight className="w-4 h-4" />
          )}
          <span>{isTamil ? "தொடரவும்" : "Save & Continue"}</span>
        </button>
      </form>
    </AuthSplitShell>
  );
}
