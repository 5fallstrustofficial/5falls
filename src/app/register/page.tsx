"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Lock,
  Eye,
  EyeOff,
  Loader2,
  UserPlus,
  AlertCircle,
} from "lucide-react";
import AuthSplitShell, { GoogleOAuthIcon } from "@/components/AuthSplitShell";
import MemberDetailsFormFields, {
  type MemberFormValues,
} from "@/components/MemberDetailsFormFields";
import { ensureBrowserClient } from "@/lib/supabase/client";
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

export default function RegisterPage() {
  const router = useRouter();
  const { isTamil } = useLanguage();

  const [values, setValues] = useState<MemberFormValues>(INITIAL_VALUES);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFieldChange = <K extends keyof MemberFormValues>(
    key: K,
    value: MemberFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleGoogleRegister = async () => {
    setError(null);
    setOauthLoading(true);
    try {
      const supabase = await ensureBrowserClient();
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/register/payment`,
        },
      });
      if (oauthErr) {
        setError(oauthErr.message);
        setOauthLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start Google Sign-Up.");
      setOauthLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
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

    if (password.length < 6) {
      setError(
        isTamil
          ? "கடவுச்சொல் குறைந்தது 6 எழுத்துகள் கொண்டதாக இருக்க வேண்டும்."
          : "Password must be at least 6 characters long."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(
        isTamil
          ? "கடவுச்சொல்லும் உறுதிப்படுத்தல் கடவுச்சொல்லும் பொருந்தவில்லை."
          : "Password and Confirm Password do not match."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = await ensureBrowserClient();
      const metadataPayload = {
        full_name: values.fullName.trim(),
        phone: cleanedPhone,
        district: values.district,
        date_of_birth: values.dateOfBirth || null,
        gender: values.gender || null,
        blood_group: values.bloodGroup || null,
        assembly_constituency: values.assemblyConstituency.trim(),
        panchayat_area: values.panchayatArea.trim(),
        pincode: values.pincode.trim() || null,
        affiliation_type: values.affiliationType || null,
        organization_name: values.organizationName.trim() || null,
        work_status: values.workStatus || null,
        profession: values.profession.trim() || null,
        company_name: values.companyName.trim() || null,
        work_location: values.workLocation.trim() || null,
        previous_work: values.previousWork.trim() || null,
        past_field_work: values.pastFieldWork,
      };

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: values.email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/register/payment`,
          data: metadataPayload,
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        setLoading(false);
        return;
      }

      if (data.session) {
        await fetch("/api/auth/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...values,
            fullName: values.fullName.trim(),
            phone: cleanedPhone,
          }),
        });
        router.push("/register/payment");
        router.refresh();
        return;
      }

      router.push(
        `/register/payment?pendingVerification=1&email=${encodeURIComponent(values.email.trim())}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <AuthSplitShell
      title={isTamil ? "உறுப்பினர் பதிவு" : "Create your account"}
      subtitle={
        isTamil
          ? "ஐந்தருவி அறக்கட்டளை இயக்கத்தில் இணையுங்கள்"
          : "Join Five Falls Women's Welfare Trust community"
      }
      footerPrompt={
        <>
          {isTamil ? "ஏற்கனவே கணக்கு உள்ளதா? " : "Already have an account? "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            {isTamil ? "உள்நுழைக" : "Sign in"}
          </Link>
        </>
      }
    >
      {/* Google OAuth Button */}
      <button
        type="button"
        onClick={handleGoogleRegister}
        disabled={oauthLoading || loading}
        className="w-full h-11 rounded-full border border-[#dce2ea] bg-white hover:bg-[#f9fafb] hover:border-primary/40 text-sm font-semibold text-ink inline-flex items-center justify-center gap-2.5 transition-all shadow-2xs disabled:opacity-60"
      >
        {oauthLoading ? (
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
        ) : (
          <GoogleOAuthIcon />
        )}
        <span>{isTamil ? "Google மூலம் பதிவு செய்க" : "Continue with Google"}</span>
      </button>

      {/* Divider */}
      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#dce2ea]" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-3 text-ink-steel font-medium tracking-wider">
            {isTamil ? "அல்லது விவரங்களை உள்ளிடவும்" : "or register with email"}
          </span>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-5">
        <MemberDetailsFormFields values={values} onChange={handleFieldChange} />

        {/* Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-[#dce2ea] bg-[#f9fafb]/60 p-4">
          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-ink mb-1">
              {isTamil ? "கடவுச்சொல்" : "Password"} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-ink-mute absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 chars"
                className="w-full h-10 pl-9 pr-9 rounded-xl border border-[#dce2ea] bg-white text-sm text-ink placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-steel hover:text-ink p-1"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-confirm-password"
              className="block text-xs font-semibold text-ink mb-1"
            >
              {isTamil ? "கடவுச்சொல் உறுதிப்படுத்து" : "Confirm Password"}{" "}
              <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-ink-mute absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="reg-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full h-10 pl-9 pr-9 rounded-xl border border-[#dce2ea] bg-white text-sm text-ink placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-steel hover:text-ink p-1"
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || oauthLoading}
          className="w-full pill-primary h-11 text-sm gap-2 shadow-sm mt-2 disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <UserPlus className="w-4 h-4" />
          )}
          <span>{isTamil ? "பதிவு செய்து தொடரவும்" : "Create Account & Continue"}</span>
        </button>
      </form>
    </AuthSplitShell>
  );
}
