"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  X,
  Pin,
  Mail,
  Loader2,
  Send,
  AlertCircle,
  Filter,
  Search,
  RotateCcw,
  Users,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type { PersonRecord } from "@/types/portal";

interface NewAnnouncementModalProps {
  isOpen: boolean;
  onClose: () => void;
  registeredUserCount: number;
  resendConfigured: boolean;
  canPin: boolean;
  canEmail: boolean;
  /** Without access to the People directory, email goes to all registered users. */
  canChooseRecipients: boolean;
  onSubmit: (payload: {
    title: string;
    description: string;
    isPinned: boolean;
    sendEmail: boolean;
    recipientEmails?: string[];
  }) => Promise<string | null>;
}

export default function NewAnnouncementModal({
  isOpen,
  onClose,
  registeredUserCount,
  resendConfigured,
  canPin,
  canEmail,
  canChooseRecipients,
  onSubmit,
}: NewAnnouncementModalProps) {
  const { isTamil } = useLanguage();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [sendEmail, setSendEmail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Detailed email recipient filtering
  const [people, setPeople] = useState<PersonRecord[]>([]);
  const [loadingPeople, setLoadingPeople] = useState(false);
  const [peopleLoaded, setPeopleLoaded] = useState(false);
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [districtFilter, setDistrictFilter] = useState<string>("all");
  const [verifiedFilter, setVerifiedFilter] = useState<"all" | "verified" | "unverified">("all");
  const [paymentFilter, setPaymentFilter] = useState<"all" | "paid" | "unpaid">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isOpen || !sendEmail || !canChooseRecipients || peopleLoaded) return;
    let active = true;
    setLoadingPeople(true);
    fetch("/api/people")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { people?: PersonRecord[] } | null) => {
        if (!active) return;
        if (data?.people) {
          setPeople(data.people.filter((p) => Boolean(p.email?.trim())));
        }
        setPeopleLoaded(true);
      })
      .catch(() => {
        if (active) setPeopleLoaded(true);
      })
      .finally(() => {
        if (active) setLoadingPeople(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, sendEmail, canChooseRecipients, peopleLoaded]);

  const availableRoles = useMemo(() => {
    const set = new Set<string>();
    people.forEach((p) => {
      if (p.role) set.add(p.role);
    });
    return Array.from(set).sort();
  }, [people]);

  const availableDistricts = useMemo(() => {
    const set = new Set<string>();
    people.forEach((p) => {
      if (p.district?.trim()) set.add(p.district.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [people]);

  const filteredPeople = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return people.filter((p) => {
      if (roleFilter !== "all" && p.role !== roleFilter) return false;
      if (districtFilter !== "all" && (p.district?.trim() || "") !== districtFilter) return false;
      if (verifiedFilter === "verified" && !p.is_verified) return false;
      if (verifiedFilter === "unverified" && p.is_verified) return false;
      if (paymentFilter === "paid" && !p.payment_completed) return false;
      if (paymentFilter === "unpaid" && p.payment_completed) return false;
      if (q) {
        const hay = `${p.full_name} ${p.email} ${p.phone ?? ""} ${p.district ?? ""} ${p.role}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [people, roleFilter, districtFilter, verifiedFilter, paymentFilter, searchQuery]);

  const selectedRecipients = useMemo(() => {
    return filteredPeople.filter((p) => !excludedIds.has(p.id));
  }, [filteredPeople, excludedIds]);

  const togglePerson = (id: string) => {
    setExcludedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAllMatching = () => {
    setExcludedIds((prev) => {
      const next = new Set(prev);
      filteredPeople.forEach((p) => next.delete(p.id));
      return next;
    });
  };

  const handleExcludeAllMatching = () => {
    setExcludedIds((prev) => {
      const next = new Set(prev);
      filteredPeople.forEach((p) => next.add(p.id));
      return next;
    });
  };

  const handleResetFilters = () => {
    setRoleFilter("all");
    setDistrictFilter("all");
    setVerifiedFilter("all");
    setPaymentFilter("all");
    setSearchQuery("");
    setExcludedIds(new Set());
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !description.trim()) {
      setError(
        isTamil
          ? "தலைப்பு மற்றும் விளக்கம் இரண்டும் அவசியம்."
          : "Title and Description are required."
      );
      return;
    }

    if (sendEmail && peopleLoaded && selectedRecipients.length === 0) {
      setError(
        isTamil
          ? "குறைந்தபட்சம் ஒரு மின்னஞ்சல் பெறுநரைத் தேர்ந்தெடுக்கவும் அல்லது மின்னஞ்சல் அனுப்புவதை நிறுத்தவும்."
          : "Please select at least one email recipient or uncheck Send notification email."
      );
      return;
    }

    setSubmitting(true);
    const errMsg = await onSubmit({
      title: title.trim(),
      description: description.trim(),
      isPinned,
      sendEmail,
      recipientEmails:
        sendEmail && peopleLoaded
          ? selectedRecipients.map((p) => p.email.trim().toLowerCase())
          : undefined,
    });
    setSubmitting(false);

    if (errMsg) {
      setError(errMsg);
      return;
    }

    setTitle("");
    setDescription("");
    setIsPinned(false);
    setSendEmail(false);
    handleResetFilters();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-announcement-title"
    >
      <div
        className={`relative w-full ${
          sendEmail ? "max-w-2xl" : "max-w-lg"
        } bg-white rounded-modal border border-[#dce2ea] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.22)] overflow-hidden max-h-[90vh] flex flex-col transition-all`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#dce2ea] shrink-0">
          <h2 id="new-announcement-title" className="text-lg font-bold text-ink">
            {isTamil ? "புதிய அறிவிப்பு" : "New announcement"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full flex items-center justify-center text-ink-steel hover:text-ink hover:bg-[#f1f4f8] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 flex-1 min-h-0 overflow-y-auto overscroll-contain">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Title */}
          <div>
            <label htmlFor="ann-title" className="block text-xs font-semibold text-ink mb-1.5">
              {isTamil ? "தலைப்பு" : "Title"} <span className="text-red-500">*</span>
            </label>
            <input
              id="ann-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isTamil
                  ? "இந்த அறிவிப்பு எதைப் பற்றியது?"
                  : "What is this announcement about?"
              }
              className="w-full h-11 px-3.5 rounded-xl border border-[#dce2ea] bg-[#f9fafb] text-sm text-ink placeholder:text-ink-mute focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="ann-desc" className="block text-xs font-semibold text-ink mb-1.5">
              {isTamil ? "விளக்கம் / செய்தி" : "Description"}{" "}
              <span className="text-red-500">*</span>
            </label>
            <textarea
              id="ann-desc"
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                isTamil
                  ? "அறக்கட்டளை உறுப்பினர்கள் மற்றும் தன்னார்வலர்களுக்கான செய்தியை எழுதுங்கள்..."
                  : "Write the announcement message for Five Falls members and volunteers..."
              }
              className="w-full p-3.5 rounded-xl border border-[#dce2ea] bg-[#f9fafb] text-sm text-ink placeholder:text-ink-mute focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all resize-y min-h-[100px]"
            />
          </div>

          {/* Checkboxes */}
          <div className="space-y-3 pt-1">
            {canPin && (
            <label className="flex items-center gap-2.5 text-sm text-ink-slate cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="w-4 h-4 rounded border-[#dce2ea] text-primary focus:ring-primary/30 accent-[#006aff]"
              />
              <Pin className="w-3.5 h-3.5 text-amber-500" />
              <span className="font-medium text-ink">
                {isTamil ? "மேலே பொருத்தவும் (Pin to top)" : "Pin to top"}
              </span>
            </label>
            )}

            {canEmail && (
            <label className="flex items-start gap-2.5 text-sm text-ink-slate cursor-pointer select-none">
              <input
                type="checkbox"
                checked={sendEmail}
                onChange={(e) => setSendEmail(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded border-[#dce2ea] text-primary focus:ring-primary/30 accent-[#006aff]"
              />
              <div>
                <div className="flex items-center gap-1.5 font-medium text-ink">
                  <Mail className="w-3.5 h-3.5 text-primary" />
                  <span>
                    {isTamil
                      ? "மின்னஞ்சல் அறிவிப்பு அனுப்பு (பெறுநர்களைத் தேர்ந்தெடுக்கவும்)"
                      : "Send notification email (choose recipients)"}
                  </span>
                </div>
                <p className="text-[11px] text-ink-steel mt-0.5">
                  {peopleLoaded
                    ? `Selected ${selectedRecipients.length} of ${people.length} member${
                        people.length === 1 ? "" : "s"
                      }${resendConfigured ? " via Resend" : " (preview mode until RESEND_API_KEY is set)"}.`
                    : registeredUserCount > 0
                    ? `${registeredUserCount} registered member${
                        registeredUserCount === 1 ? "" : "s"
                      } available${resendConfigured ? " via Resend" : " (preview mode)"}.`
                    : resendConfigured
                    ? "Will send via Resend to selected recipients."
                    : "Preview mode: set RESEND_API_KEY in .env.local to dispatch live emails."}
                </p>
              </div>
            </label>
            )}
          </div>

          {/* Detailed Email Recipient Filter Panel */}
          {sendEmail && canChooseRecipients && (
            <div className="rounded-2xl border border-[#dce2ea] bg-[#f9fafb] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                  <Filter className="w-3.5 h-3.5 text-primary" />
                  <span>
                    {isTamil
                      ? "மின்னஞ்சல் பெறுநர் வடிகட்டி"
                      : "Filter who receives this email"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                    <Users className="w-3 h-3" />
                    {selectedRecipients.length} selected
                  </span>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-steel hover:text-ink"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                </div>
              </div>

              {/* Attribute Filters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-ink-steel mb-1">
                    Role
                  </label>
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="w-full h-9 rounded-lg border border-[#dce2ea] bg-white px-2.5 text-xs text-ink focus:outline-none focus:border-primary"
                  >
                    <option value="all">All roles</option>
                    {availableRoles.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-ink-steel mb-1">
                    District
                  </label>
                  <select
                    value={districtFilter}
                    onChange={(e) => setDistrictFilter(e.target.value)}
                    className="w-full h-9 rounded-lg border border-[#dce2ea] bg-white px-2.5 text-xs text-ink focus:outline-none focus:border-primary"
                  >
                    <option value="all">All districts</option>
                    {availableDistricts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-ink-steel mb-1">
                    Verification
                  </label>
                  <select
                    value={verifiedFilter}
                    onChange={(e) =>
                      setVerifiedFilter(e.target.value as "all" | "verified" | "unverified")
                    }
                    className="w-full h-9 rounded-lg border border-[#dce2ea] bg-white px-2.5 text-xs text-ink focus:outline-none focus:border-primary"
                  >
                    <option value="all">All statuses</option>
                    <option value="verified">Verified only</option>
                    <option value="unverified">Unverified only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-ink-steel mb-1">
                    Payment
                  </label>
                  <select
                    value={paymentFilter}
                    onChange={(e) =>
                      setPaymentFilter(e.target.value as "all" | "paid" | "unpaid")
                    }
                    className="w-full h-9 rounded-lg border border-[#dce2ea] bg-white px-2.5 text-xs text-ink focus:outline-none focus:border-primary"
                  >
                    <option value="all">All payments</option>
                    <option value="paid">Paid only</option>
                    <option value="unpaid">Unpaid only</option>
                  </select>
                </div>
              </div>

              {/* Search & Bulk Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-ink-mute absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, email, phone, or district..."
                    className="w-full h-9 rounded-lg border border-[#dce2ea] bg-white pl-8 pr-3 text-xs text-ink placeholder:text-ink-mute focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleSelectAllMatching}
                    className="h-9 px-2.5 rounded-lg border border-[#dce2ea] bg-white text-[11px] font-semibold text-ink hover:bg-[#f1f4f8]"
                  >
                    Include all ({filteredPeople.length})
                  </button>
                  <button
                    type="button"
                    onClick={handleExcludeAllMatching}
                    className="h-9 px-2.5 rounded-lg border border-[#dce2ea] bg-white text-[11px] font-semibold text-ink-steel hover:bg-[#f1f4f8]"
                  >
                    Exclude all
                  </button>
                </div>
              </div>

              {/* Individual Include / Exclude Checklist */}
              <div className="max-h-44 overflow-y-auto rounded-xl border border-[#dce2ea] bg-white divide-y divide-[#dce2ea]/60">
                {loadingPeople ? (
                  <div className="flex items-center justify-center gap-2 py-6 text-xs text-ink-steel">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    <span>Loading member directory...</span>
                  </div>
                ) : filteredPeople.length === 0 ? (
                  <div className="py-6 text-center text-xs text-ink-steel">
                    No members match the current filters.
                  </div>
                ) : (
                  filteredPeople.map((person) => {
                    const included = !excludedIds.has(person.id);
                    return (
                      <label
                        key={person.id}
                        className="flex items-center justify-between gap-3 px-3 py-2 text-xs cursor-pointer hover:bg-[#f9fafb]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={included}
                            onChange={() => togglePerson(person.id)}
                            className="w-3.5 h-3.5 rounded border-[#dce2ea] accent-[#006aff] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-ink truncate">
                              {person.full_name || person.email}
                            </div>
                            <div className="text-[11px] text-ink-steel truncate">
                              {person.email}
                              {person.district ? ` · ${person.district}` : ""}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="rounded bg-[#f1f4f8] px-1.5 py-0.5 text-[10px] font-semibold text-ink-slate">
                            {person.role}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              person.is_verified
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {person.is_verified ? "Verified" : "Pending"}
                          </span>
                        </div>
                      </label>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#dce2ea]">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="pill-secondary text-sm h-10 px-5"
            >
              {isTamil ? "ரத்து செய்" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="pill-primary text-sm h-10 px-5 gap-2 shadow-sm disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>
                {sendEmail && peopleLoaded
                  ? isTamil
                    ? `வெளியிட்டு ${selectedRecipients.length} பேருக்கு அனுப்பு`
                    : `Post & Email (${selectedRecipients.length})`
                  : isTamil
                  ? "அறிவிப்பை வெளியிடு"
                  : "Post announcement"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
