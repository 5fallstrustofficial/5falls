"use client";

import React from "react";
import { TAMIL_NADU_DISTRICTS } from "@/data/districts";
import {
  AFFILIATION_TYPE_OPTIONS,
  ASSEMBLY_CONSTITUENCIES_BY_DISTRICT,
  BLOOD_GROUP_OPTIONS,
  GENDER_OPTIONS,
  PAST_FIELD_WORK_OPTIONS,
  WORK_STATUS_OPTIONS,
} from "@/data/registrationOptions";

export interface MemberFormValues {
  fullName: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  district: string;
  assemblyConstituency: string;
  panchayatArea: string;
  pincode: string;
  affiliationType: string;
  organizationName: string;
  workStatus: string;
  profession: string;
  companyName: string;
  workLocation: string;
  previousWork: string;
  pastFieldWork: string[];
}

interface MemberDetailsFormFieldsProps {
  values: MemberFormValues;
  onChange: <K extends keyof MemberFormValues>(key: K, value: MemberFormValues[K]) => void;
  emailReadOnly?: boolean;
  emailRequired?: boolean;
}

const inputCls =
  "w-full h-10 px-3.5 rounded-xl border border-[#dce2ea] bg-[#f9fafb] text-sm text-ink placeholder:text-ink-mute focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all";

export default function MemberDetailsFormFields({
  values,
  onChange,
  emailReadOnly = false,
  emailRequired = true,
}: MemberDetailsFormFieldsProps) {
  const constituencies = ASSEMBLY_CONSTITUENCIES_BY_DISTRICT[values.district] ?? [];

  const toggleFieldWork = (item: string) => {
    const exists = values.pastFieldWork.includes(item);
    const next = exists
      ? values.pastFieldWork.filter((x) => x !== item)
      : [...values.pastFieldWork, item];
    onChange("pastFieldWork", next);
  };

  return (
    <div className="space-y-5">
      {/* 1. Personal Details */}
      <div className="space-y-3 rounded-2xl border border-[#dce2ea] bg-[#f9fafb]/60 p-4">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">
          1. Personal Details
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">
              Candidate Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              autoComplete="name"
              value={values.fullName}
              onChange={(e) => onChange("fullName", e.target.value)}
              placeholder="Your full name"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Mobile <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              required
              autoComplete="tel"
              value={values.phone}
              onChange={(e) => onChange("phone", e.target.value)}
              placeholder="+91 98765 43210"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Email {emailRequired && <span className="text-red-500">*</span>}
            </label>
            <input
              type="email"
              required={emailRequired}
              readOnly={emailReadOnly}
              autoComplete="email"
              value={values.email}
              onChange={(e) => onChange("email", e.target.value)}
              placeholder="name@example.com"
              className={`${inputCls} ${emailReadOnly ? "opacity-75 cursor-not-allowed" : ""}`}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Date of Birth
            </label>
            <input
              type="date"
              value={values.dateOfBirth}
              onChange={(e) => onChange("dateOfBirth", e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Gender
            </label>
            <select
              value={values.gender}
              onChange={(e) => onChange("gender", e.target.value)}
              className={inputCls}
            >
              <option value="">— Select —</option>
              {GENDER_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">
              Blood Group
            </label>
            <select
              value={values.bloodGroup}
              onChange={(e) => onChange("bloodGroup", e.target.value)}
              className={inputCls}
            >
              <option value="">— Select —</option>
              {BLOOD_GROUP_OPTIONS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. Location Details */}
      <div className="space-y-3 rounded-2xl border border-[#dce2ea] bg-[#f9fafb]/60 p-4">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">
          2. Location Details
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              District <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={values.district}
              onChange={(e) => {
                onChange("district", e.target.value);
                onChange("assemblyConstituency", "");
              }}
              className={inputCls}
            >
              <option value="">— Select —</option>
              {TAMIL_NADU_DISTRICTS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Assembly Constituency <span className="text-red-500">*</span>
            </label>
            {constituencies.length > 0 ? (
              <select
                required
                value={values.assemblyConstituency}
                onChange={(e) => onChange("assemblyConstituency", e.target.value)}
                className={inputCls}
              >
                <option value="">— Select —</option>
                {constituencies.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
                <option value="Other">Other</option>
              </select>
            ) : (
              <input
                type="text"
                required
                value={values.assemblyConstituency}
                onChange={(e) => onChange("assemblyConstituency", e.target.value)}
                placeholder="Enter assembly constituency"
                className={inputCls}
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Panchayat / Area <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={values.panchayatArea}
              onChange={(e) => onChange("panchayatArea", e.target.value)}
              placeholder="e.g. Selaiyur, Tambaram"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Pincode
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={values.pincode}
              onChange={(e) => onChange("pincode", e.target.value.replace(/\D/g, ""))}
              placeholder="600073"
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {/* 3. Affiliation & Professional Details */}
      <div className="space-y-3 rounded-2xl border border-[#dce2ea] bg-[#f9fafb]/60 p-4">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">
          3. Affiliation &amp; Professional Details
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Affiliation Type
            </label>
            <select
              value={values.affiliationType}
              onChange={(e) => onChange("affiliationType", e.target.value)}
              className={inputCls}
            >
              <option value="">— Select —</option>
              {AFFILIATION_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              NGO / Organization Name
            </label>
            <input
              type="text"
              value={values.organizationName}
              onChange={(e) => onChange("organizationName", e.target.value)}
              placeholder="Organization name (if any)"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Work Status
            </label>
            <select
              value={values.workStatus}
              onChange={(e) => onChange("workStatus", e.target.value)}
              className={inputCls}
            >
              <option value="">— Select —</option>
              {WORK_STATUS_OPTIONS.map((ws) => (
                <option key={ws} value={ws}>
                  {ws}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Profession / Designation
            </label>
            <input
              type="text"
              value={values.profession}
              onChange={(e) => onChange("profession", e.target.value)}
              placeholder="e.g. Accountant, Student, Teacher"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Company / Employer Name
            </label>
            <input
              type="text"
              value={values.companyName}
              onChange={(e) => onChange("companyName", e.target.value)}
              placeholder="Enter company name"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">
              Work Location / Area
            </label>
            <input
              type="text"
              value={values.workLocation}
              onChange={(e) => onChange("workLocation", e.target.value)}
              placeholder="e.g. Guindy, Chennai"
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">
              Previous Works / Volunteering Background (If you never worked before, mention Nil)
            </label>
            <textarea
              rows={3}
              value={values.previousWork}
              onChange={(e) => onChange("previousWork", e.target.value)}
              placeholder="Brief summary of past volunteer or social initiatives, or mention 'Nil'..."
              className="w-full p-3 rounded-xl border border-[#dce2ea] bg-[#f9fafb] text-sm text-ink placeholder:text-ink-mute focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all resize-y"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-2">
              Past Field Work (select all that apply)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PAST_FIELD_WORK_OPTIONS.map((item) => {
                const checked = values.pastFieldWork.includes(item);
                return (
                  <label
                    key={item}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs cursor-pointer transition-colors ${
                      checked
                        ? "border-primary bg-primary/5 text-ink font-semibold"
                        : "border-[#dce2ea] bg-white text-ink-slate hover:bg-[#f1f4f8]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFieldWork(item)}
                      className="w-3.5 h-3.5 rounded accent-[#006aff]"
                    />
                    <span>{item}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
