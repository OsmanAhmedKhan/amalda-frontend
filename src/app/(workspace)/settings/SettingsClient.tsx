"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  updateProfile,
  updatePreferences,
  updatePassword,
  signOutAllDevices,
  deleteMyAccount,
  type SettingsState,
} from "./actions";
import {
  CheckCircle2,
  AlertTriangle,
  Lock,
  User,
  Sliders,
  Eye,
  EyeOff,
  LogOut,
  ShieldCheck,
  Building2,
  Mail,
  Loader2,
  ChevronDown,
  Check,
  ArrowRight,
  Sparkles,
  Trash2,
} from "lucide-react";

const OVERLAY_EVENT = "amalda:overlay-open";

interface SettingsInitialData {
  fullName: string;
  email: string;
  jobTitle: string;
  organization: string;
  defaultJurisdiction: string;
  riskSensitivity: string;
  includeCitations: boolean;
  createdAt: string;
  lastSignInAt: string;
  userId: string;
  isOnboarding: boolean;
  missingSetupItems: string[];
  hasCompletedProfile: boolean;
  hasCompletedPreferences: boolean;
}

type SettingsTab = "profile" | "preferences" | "security";

interface SelectOption {
  value: string;
  label: string;
  description?: string;
}

interface EnterpriseSelectProps {
  id: string;
  name: string;
  labelId: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

function EnterpriseSelect({
  id,
  name,
  labelId,
  options,
  value,
  onChange,
  disabled = false,
}: EnterpriseSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const sourceKey = `settings-select-${id}`;

  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    const onOverlayOpen = (e: Event) => {
      const source = (e as CustomEvent<{ source?: string }>).detail?.source;
      if (source !== sourceKey) {
        setIsOpen(false);
      }
    };
    window.addEventListener(OVERLAY_EVENT, onOverlayOpen);
    return () => window.removeEventListener(OVERLAY_EVENT, onOverlayOpen);
  }, [sourceKey]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDownOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDownOutside);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDownOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const toggleOpen = () => {
    const next = !isOpen;
    setIsOpen(next);
    if (next) {
      window.dispatchEvent(
        new CustomEvent(OVERLAY_EVENT, { detail: { source: sourceKey } })
      );
    }
  };

  return (
    <div ref={containerRef} className={`relative w-full min-w-0 ${isOpen ? "z-30" : "z-10"}`}>
      <input type="hidden" name={name} value={value} />

      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-labelledby={labelId}
        onClick={toggleOpen}
        className={`w-full min-w-0 min-h-[44px] flex items-center justify-between gap-2.5 border px-3.5 py-2.5 text-left transition-colors disabled:opacity-50 ${
          isOpen
            ? "bg-[#FFFFFF] border-[#000000] ring-1 ring-[#000000]"
            : "bg-[#FAFAFA] border-[#D1D1D6] hover:border-[#000000]"
        }`}
      >
        <span className="text-sm text-[#000000] font-medium truncate block min-w-0 flex-1">
          {selectedOption?.label}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#666666] shrink-0 transition-transform duration-150 ${
            isOpen ? "rotate-180 text-[#000000]" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-labelledby={labelId}
          className="absolute left-0 right-0 top-[calc(100%+4px)] w-full bg-[#FFFFFF] border border-[#000000] shadow-xl z-40 overflow-hidden"
        >
          <div className="max-h-60 overflow-y-auto divide-y divide-[#F4F4F6]">
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full min-w-0 px-3.5 py-3 flex items-start justify-between gap-3 text-left transition-colors ${
                    isSelected
                      ? "bg-[#000000] text-[#FFFFFF]"
                      : "bg-[#FFFFFF] text-[#000000] hover:bg-[#F4F4F6]"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <span className="text-xs sm:text-sm font-semibold block break-words">
                      {option.label}
                    </span>
                    {option.description && (
                      <span
                        className={`text-[11px] block mt-0.5 leading-snug break-words ${
                          isSelected ? "text-[#D1D1D6]" : "text-[#666666]"
                        }`}
                      >
                        {option.description}
                      </span>
                    )}
                  </div>
                  {isSelected && <Check className="w-4 h-4 shrink-0 mt-0.5" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const JURISDICTION_OPTIONS: SelectOption[] = [
  {
    value: "India",
    label: "India (Indian Contract Act)",
    description: "Indian Contract Act, 1872 and domestic precedents",
  },
  {
    value: "United States",
    label: "United States",
    description: "US federal and standard commercial contract law",
  },
  {
    value: "United Kingdom",
    label: "United Kingdom",
    description: "English common law and UK statutory standards",
  },
  {
    value: "European Union",
    label: "European Union",
    description: "EU commercial directives and GDPR compliance",
  },
  {
    value: "Singapore",
    label: "Singapore",
    description: "Singapore contract law and international arbitration",
  },
  {
    value: "International",
    label: "International / General",
    description: "Cross-border commercial best practices",
  },
];

const REVIEW_STYLE_OPTIONS: SelectOption[] = [
  {
    value: "strict",
    label: "Strict",
    description: "Flag every possible edge case and minor risk",
  },
  {
    value: "balanced",
    label: "Balanced",
    description: "Standard contract review for everyday agreements",
  },
  {
    value: "commercial",
    label: "Focused",
    description: "Highlight only major, deal-breaking liabilities",
  },
];

const UTC_DATE_FMT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return UTC_DATE_FMT.format(d);
}

function getPasswordStrength(pw: string): { label: string; score: number; color: string } {
  if (!pw) return { label: "", score: 0, color: "bg-[#E5E5EA]" };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { label: "Weak", score: 1, color: "bg-[#CC0000]" };
  if (score === 2) return { label: "Fair", score: 2, color: "bg-[#D97706]" };
  if (score === 3) return { label: "Strong", score: 3, color: "bg-[#0070F3]" };
  return { label: "Very Strong", score: 4, color: "bg-[#008800]" };
}

export default function SettingsClient({ initialData }: { initialData: SettingsInitialData }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SettingsTab>(() =>
    !initialData.hasCompletedProfile ? "profile" : !initialData.hasCompletedPreferences ? "preferences" : "profile"
  );

  const [jurisdiction, setJurisdiction] = useState(initialData.defaultJurisdiction);
  const [reviewStyle, setReviewStyle] = useState(initialData.riskSensitivity);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [signingOutAll, setSigningOutAll] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState("");

  const [profileState, profileAction, isProfilePending] = useActionState(updateProfile, null);
  const [prefState, prefAction, isPrefPending] = useActionState(updatePreferences, null);
  const [deleteState, deleteAction, isDeletePending] = useActionState(deleteMyAccount, null);
  const [passwordState, passwordAction, isPasswordPending] = useActionState(
    async (prevState: SettingsState, formData: FormData) => {
      const result = await updatePassword(prevState, formData);
      if (result?.updatedAt) {
        setNewPassword("");
        setConfirmPassword("");
      }
      return result;
    },
    null
  );

  useEffect(() => {
    if (profileState?.updatedAt || prefState?.updatedAt) {
      router.refresh();
    }
  }, [profileState?.updatedAt, prefState?.updatedAt, router]);

  const strength = getPasswordStrength(newPassword);
  const isSetupIncomplete = initialData.missingSetupItems.length > 0;

  const nameParts = initialData.fullName.split(" ").filter(Boolean);
  const initials =
    nameParts.length > 1
      ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
      : initialData.fullName.substring(0, 2).toUpperCase();

  const navItems: {
    id: SettingsTab;
    label: string;
    shortLabel: string;
    icon: typeof User;
    needsAttention?: boolean;
  }[] = [
    {
      id: "profile",
      label: "Profile",
      shortLabel: "Profile",
      icon: User,
      needsAttention: !initialData.hasCompletedProfile,
    },
    {
      id: "preferences",
      label: "Review Settings",
      shortLabel: "Review",
      icon: Sliders,
      needsAttention: !initialData.hasCompletedPreferences,
    },
    { id: "security", label: "Security", shortLabel: "Security", icon: Lock },
  ];

  return (
    <div className="p-3 min-[380px]:p-4 sm:p-6 lg:p-8 max-w-[1280px] mx-auto w-full min-w-0 flex-1 flex flex-col gap-4 sm:gap-6">
      {/* WORKSPACE SETUP BANNER (for new signups or incomplete profiles) */}
      {isSetupIncomplete && (
        <div className="bg-[#0B0F19] text-[#FFFFFF] border border-[#0B0F19] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="p-2 bg-[#FFFFFF]/10 border border-[#FFFFFF]/15 shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4 text-[#FFFFFF]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-bold tracking-tight text-[#FFFFFF]">
                {initialData.isOnboarding
                  ? "Welcome to AMALDA Legal — Complete your workspace setup"
                  : "Complete your counsel profile & review settings"}
              </h2>
              <p className="text-[11px] sm:text-xs text-[#CBD5E1] mt-1 leading-relaxed">
                Required to personalize risk audits and exported reports:{" "}
                <span className="font-semibold text-[#FFFFFF]">
                  {initialData.missingSetupItems.join(", ")}
                </span>
                .
              </p>
            </div>
          </div>

          <Link
            prefetch={false}
            href="/dashboard"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 border border-[#FFFFFF]/25 text-[#FFFFFF] text-[10px] font-bold uppercase tracking-widest transition-colors shrink-0 whitespace-nowrap"
          >
            Skip for now <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* HEADER */}
      <div className="pb-4 sm:pb-5 border-b border-[#D1D1D6] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl min-[380px]:text-2xl sm:text-[28px] font-semibold text-[#000000] tracking-tight leading-tight mb-1">
            Settings
          </h1>
          <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
            Update your profile, contract review settings, and password.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 bg-[#FFFFFF] border border-[#D1D1D6] shrink-0">
          <ShieldCheck className="w-3.5 h-3.5 text-[#008800] shrink-0" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#000000]">
            {isSetupIncomplete ? "Setup Pending" : "Profile Complete"}
          </span>
        </div>
      </div>

      {/* MOBILE TAB BAR (< lg) */}
      <div className="lg:hidden grid grid-cols-3 bg-[#FFFFFF] border border-[#D1D1D6] divide-x divide-[#D1D1D6] w-full">
        {navItems.map(({ id, label, shortLabel, icon: Icon, needsAttention }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`relative min-h-[46px] px-1.5 sm:px-3 py-2 text-[9px] min-[380px]:text-[10px] font-bold uppercase tracking-wider flex flex-col min-[420px]:flex-row items-center justify-center gap-1 min-[420px]:gap-1.5 transition-colors min-w-0 ${
                active
                  ? "bg-[#000000] text-[#FFFFFF]"
                  : "text-[#666666] hover:text-[#000000] hover:bg-[#F4F4F6]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate min-[420px]:hidden">{shortLabel}</span>
              <span className="truncate hidden min-[420px]:inline">{label}</span>
              {needsAttention && (
                <span className="h-1.5 w-1.5 bg-[#D97706] rounded-full shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* MAIN 12-COLUMN SETTINGS LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start min-w-0">
        {/* DESKTOP LEFT RAIL (3 COLS) */}
        <aside className="hidden lg:flex lg:col-span-3 flex-col gap-4 sticky top-24 min-w-0">
          <div className="bg-[#FFFFFF] border border-[#D1D1D6] p-4 flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 bg-[#000000] text-[#FFFFFF] flex items-center justify-center text-xs font-bold shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#000000] truncate">{initialData.fullName}</p>
              <p className="text-[11px] text-[#666666] truncate">{initialData.email}</p>
            </div>
          </div>

          <nav className="bg-[#FFFFFF] border border-[#D1D1D6] divide-y divide-[#EBEBEF]">
            {navItems.map(({ id, label, icon: Icon, needsAttention }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                    active
                      ? "bg-[#000000] text-[#FFFFFF]"
                      : "text-[#666666] hover:text-[#000000] hover:bg-[#F4F4F6]"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{label}</span>
                  </span>
                  {needsAttention && (
                    <span className="h-2 w-2 bg-[#D97706] rounded-full shrink-0" />
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* RIGHT CONTENT AREA (9 COLS) */}
        <div className="lg:col-span-9 flex flex-col gap-5 sm:gap-6 min-w-0">
          {/* TAB 1: PROFILE */}
          {activeTab === "profile" && (
            <section className="bg-[#FFFFFF] border border-[#D1D1D6] min-w-0">
              <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#D1D1D6] bg-[#FAFAFA] flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <User className="w-4 h-4 text-[#000000] shrink-0" />
                  <h2 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#000000]">
                    Your Profile
                  </h2>
                </div>
                <span className="text-[10px] text-[#666666] font-medium">* Required</span>
              </div>

              <div className="p-4 sm:p-6 lg:p-8">
                {profileState?.error && (
                  <div className="flex items-start gap-2.5 p-3.5 bg-[#FFF0F0] border border-[#FFCCCC] mb-5 sm:mb-6">
                    <AlertTriangle className="w-4 h-4 text-[#CC0000] shrink-0 mt-0.5" />
                    <p className="text-xs text-[#CC0000] font-semibold break-words">
                      {profileState.error}
                    </p>
                  </div>
                )}
                {profileState?.success && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-[#E6F4E6] border border-[#B3E6B3] mb-5 sm:mb-6">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#008800] shrink-0 mt-0.5" />
                      <p className="text-xs text-[#008800] font-semibold break-words">
                        {profileState.success}
                      </p>
                    </div>
                    {!initialData.hasCompletedPreferences && (
                      <button
                        type="button"
                        onClick={() => setActiveTab("preferences")}
                        className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#008800] border-b border-[#008800] self-start sm:self-auto shrink-0"
                      >
                        Next: Review Settings <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}

                <form
                  key={`${initialData.fullName}-${initialData.jobTitle}-${initialData.organization}`}
                  action={profileAction}
                  className="flex flex-col gap-5 sm:gap-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <label
                        htmlFor="settings-name"
                        className="text-[10px] font-bold uppercase tracking-widest text-[#666666]"
                      >
                        Full Name <span className="text-[#CC0000]">*</span>
                      </label>
                      <input
                        id="settings-name"
                        type="text"
                        name="name"
                        required
                        defaultValue={initialData.fullName}
                        placeholder="Your full name"
                        className="w-full min-h-[44px] border border-[#D1D1D6] bg-[#FAFAFA] focus:bg-[#FFFFFF] px-3.5 py-2.5 text-[16px] sm:text-sm text-[#000000] placeholder:text-[#8E8E93] focus:outline-none focus:border-[#000000] transition-colors"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 min-w-0">
                      <label
                        htmlFor="settings-email"
                        className="text-[10px] font-bold uppercase tracking-widest text-[#666666] flex items-center gap-1.5"
                      >
                        <Mail className="w-3 h-3 shrink-0" /> Email Address
                      </label>
                      <input
                        id="settings-email"
                        type="email"
                        value={initialData.email}
                        disabled
                        className="w-full min-h-[44px] border border-[#EBEBEF] bg-[#F4F4F6] px-3.5 py-2.5 text-[16px] sm:text-sm text-[#666666] cursor-not-allowed truncate"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 min-w-0">
                      <label
                        htmlFor="settings-title"
                        className="text-[10px] font-bold uppercase tracking-widest text-[#666666]"
                      >
                        Job Title <span className="text-[#CC0000]">*</span>
                      </label>
                      <input
                        id="settings-title"
                        type="text"
                        name="jobTitle"
                        required
                        defaultValue={initialData.jobTitle}
                        placeholder="e.g. Senior Legal Counsel"
                        className="w-full min-h-[44px] border border-[#D1D1D6] bg-[#FAFAFA] focus:bg-[#FFFFFF] px-3.5 py-2.5 text-[16px] sm:text-sm text-[#000000] placeholder:text-[#8E8E93] focus:outline-none focus:border-[#000000] transition-colors"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 min-w-0">
                      <label
                        htmlFor="settings-org"
                        className="text-[10px] font-bold uppercase tracking-widest text-[#666666] flex items-center gap-1.5"
                      >
                        <Building2 className="w-3 h-3 shrink-0" /> Company or Law Firm{" "}
                        <span className="text-[#CC0000]">*</span>
                      </label>
                      <input
                        id="settings-org"
                        type="text"
                        name="organization"
                        required
                        defaultValue={initialData.organization}
                        placeholder="e.g. AMALDA Partners"
                        className="w-full min-h-[44px] border border-[#D1D1D6] bg-[#FAFAFA] focus:bg-[#FFFFFF] px-3.5 py-2.5 text-[16px] sm:text-sm text-[#000000] placeholder:text-[#8E8E93] focus:outline-none focus:border-[#000000] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#EBEBEF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-[11px] text-[#666666]">
                      Updates are saved to your account right away.
                    </p>
                    <button
                      type="submit"
                      disabled={isProfilePending}
                      className="min-h-[44px] bg-[#000000] text-[#FFFFFF] w-full sm:w-auto px-7 py-2.5 text-[10px] font-bold uppercase tracking-widest hover:bg-[#262626] active:bg-[#333333] transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 shrink-0"
                    >
                      {isProfilePending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      {isProfilePending ? "Saving..." : "Save Profile"}
                    </button>
                  </div>
                </form>
              </div>
            </section>
          )}

          {/* TAB 2: REVIEW SETTINGS */}
          {activeTab === "preferences" && (
            <section className="bg-[#FFFFFF] border border-[#D1D1D6] min-w-0">
              <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#D1D1D6] bg-[#FAFAFA] flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <Sliders className="w-4 h-4 text-[#000000] shrink-0" />
                  <h2 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#000000]">
                    Contract Review Settings
                  </h2>
                </div>
                <span className="text-[10px] text-[#666666] font-medium">* Required</span>
              </div>

              <div className="p-4 sm:p-6 lg:p-8">
                {prefState?.error && (
                  <div className="flex items-start gap-2.5 p-3.5 bg-[#FFF0F0] border border-[#FFCCCC] mb-5 sm:mb-6">
                    <AlertTriangle className="w-4 h-4 text-[#CC0000] shrink-0 mt-0.5" />
                    <p className="text-xs text-[#CC0000] font-semibold break-words">
                      {prefState.error}
                    </p>
                  </div>
                )}
                {prefState?.success && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-[#E6F4E6] border border-[#B3E6B3] mb-5 sm:mb-6">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#008800] shrink-0 mt-0.5" />
                      <p className="text-xs text-[#008800] font-semibold break-words">
                        {prefState.success}
                      </p>
                    </div>
                    {initialData.hasCompletedProfile && (
                      <Link
                        prefetch={false}
                        href="/dashboard"
                        className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#008800] border-b border-[#008800] self-start sm:self-auto shrink-0"
                      >
                        Go to Overview <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                )}

                <form action={prefAction} className="flex flex-col gap-5 sm:gap-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <span
                        id="label-default-jurisdiction"
                        className="text-[10px] font-bold uppercase tracking-widest text-[#666666]"
                      >
                        Default Country / Law <span className="text-[#CC0000]">*</span>
                      </span>
                      <EnterpriseSelect
                        id="default-jurisdiction"
                        name="defaultJurisdiction"
                        labelId="label-default-jurisdiction"
                        options={JURISDICTION_OPTIONS}
                        value={jurisdiction}
                        onChange={setJurisdiction}
                        disabled={isPrefPending}
                      />
                      <p className="text-[11px] text-[#666666] leading-relaxed">
                        Used when a contract doesn&apos;t mention which country&apos;s laws apply.
                      </p>
                    </div>

                    <div className="flex flex-col gap-1.5 min-w-0">
                      <span
                        id="label-risk-sensitivity"
                        className="text-[10px] font-bold uppercase tracking-widest text-[#666666]"
                      >
                        Review Style <span className="text-[#CC0000]">*</span>
                      </span>
                      <EnterpriseSelect
                        id="risk-sensitivity"
                        name="riskSensitivity"
                        labelId="label-risk-sensitivity"
                        options={REVIEW_STYLE_OPTIONS}
                        value={reviewStyle}
                        onChange={setReviewStyle}
                        disabled={isPrefPending}
                      />
                      <p className="text-[11px] text-[#666666] leading-relaxed">
                        Choose how strict you want the review to be when checking clauses.
                      </p>
                    </div>
                  </div>

                  <label className="flex items-start gap-3 p-3.5 sm:p-4 bg-[#FAFAFA] border border-[#EBEBEF] cursor-pointer">
                    <input
                      type="checkbox"
                      name="includeCitations"
                      defaultChecked={initialData.includeCitations}
                      className="mt-0.5 h-4 w-4 accent-[#000000] shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-[#000000] block">
                        Include page numbers in downloaded reports
                      </span>
                      <span className="text-[11px] text-[#666666] block mt-0.5 leading-relaxed">
                        Show the exact page reference for every finding when you export a report.
                      </span>
                    </div>
                  </label>

                  <div className="pt-4 border-t border-[#EBEBEF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-[11px] text-[#666666]">
                      Saved to your account and applied to future reviews.
                    </p>
                    <button
                      type="submit"
                      disabled={isPrefPending}
                      className="min-h-[44px] bg-[#000000] text-[#FFFFFF] w-full sm:w-auto px-7 py-2.5 text-[10px] font-bold uppercase tracking-widest hover:bg-[#262626] active:bg-[#333333] transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 shrink-0"
                    >
                      {isPrefPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      {isPrefPending ? "Saving..." : "Save Settings"}
                    </button>
                  </div>
                </form>
              </div>
            </section>
          )}

          {/* TAB 3: SECURITY */}
          {activeTab === "security" && (
            <div className="flex flex-col gap-5 sm:gap-6 min-w-0">
              {/* Change Password */}
              <section className="bg-[#FFFFFF] border border-[#D1D1D6] min-w-0">
                <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#D1D1D6] bg-[#FAFAFA] flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-[#000000] shrink-0" />
                  <h2 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#000000]">
                    Change Password
                  </h2>
                </div>

                <div className="p-4 sm:p-6 lg:p-8">
                  {passwordState?.error && (
                    <div className="flex items-start gap-2.5 p-3.5 bg-[#FFF0F0] border border-[#FFCCCC] mb-5 sm:mb-6">
                      <AlertTriangle className="w-4 h-4 text-[#CC0000] shrink-0 mt-0.5" />
                      <p className="text-xs text-[#CC0000] font-semibold break-words">
                        {passwordState.error}
                      </p>
                    </div>
                  )}
                  {passwordState?.success && (
                    <div className="flex items-start gap-2.5 p-3.5 bg-[#E6F4E6] border border-[#B3E6B3] mb-5 sm:mb-6">
                      <CheckCircle2 className="w-4 h-4 text-[#008800] shrink-0 mt-0.5" />
                      <p className="text-xs text-[#008800] font-semibold break-words">
                        {passwordState.success}
                      </p>
                    </div>
                  )}

                  <form action={passwordAction} className="flex flex-col gap-5 max-w-lg w-full">
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <label
                        htmlFor="settings-password"
                        className="text-[10px] font-bold uppercase tracking-widest text-[#666666]"
                      >
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          id="settings-password"
                          type={showPassword ? "text" : "password"}
                          name="password"
                          required
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="At least 6 characters"
                          className="w-full min-h-[44px] border border-[#D1D1D6] bg-[#FAFAFA] focus:bg-[#FFFFFF] pl-3.5 pr-11 py-2.5 text-[16px] sm:text-sm text-[#000000] placeholder:text-[#8E8E93] focus:outline-none focus:border-[#000000] transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#666666] hover:text-[#000000]"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      {newPassword.length > 0 && (
                        <div className="mt-1.5">
                          <div className="grid grid-cols-4 gap-1 h-1">
                            {[1, 2, 3, 4].map((lvl) => (
                              <div
                                key={lvl}
                                className={
                                  lvl <= strength.score ? strength.color : "bg-[#E5E5EA]"
                                }
                              />
                            ))}
                          </div>
                          <span className="text-[10px] font-semibold text-[#666666] mt-1 block">
                            Strength: {strength.label}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5 min-w-0">
                      <label
                        htmlFor="settings-confirm-password"
                        className="text-[10px] font-bold uppercase tracking-widest text-[#666666]"
                      >
                        Confirm New Password
                      </label>
                      <input
                        id="settings-confirm-password"
                        type={showPassword ? "text" : "password"}
                        name="confirmPassword"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Type your new password again"
                        className="w-full min-h-[44px] border border-[#D1D1D6] bg-[#FAFAFA] focus:bg-[#FFFFFF] px-3.5 py-2.5 text-[16px] sm:text-sm text-[#000000] placeholder:text-[#8E8E93] focus:outline-none focus:border-[#000000] transition-colors"
                      />
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-[11px] text-[#666666]">
                        You will stay signed in on this device.
                      </p>
                      <button
                        type="submit"
                        disabled={isPasswordPending}
                        className="min-h-[44px] bg-[#000000] text-[#FFFFFF] w-full sm:w-auto px-7 py-2.5 text-[10px] font-bold uppercase tracking-widest hover:bg-[#262626] active:bg-[#333333] transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 shrink-0"
                      >
                        {isPasswordPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        {isPasswordPending ? "Updating..." : "Update Password"}
                      </button>
                    </div>
                  </form>
                </div>
              </section>

              {/* Account Activity */}
              <section className="bg-[#FFFFFF] border border-[#D1D1D6] min-w-0">
                <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#D1D1D6] bg-[#FAFAFA]">
                  <h2 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#000000]">
                    Account Activity
                  </h2>
                </div>

                <div className="divide-y divide-[#EBEBEF] text-xs">
                  <div className="px-4 sm:px-6 py-3.5 flex flex-col min-[380px]:flex-row min-[380px]:items-center justify-between gap-1 min-[380px]:gap-4">
                    <span className="text-[#666666]">Account Created</span>
                    <span className="font-semibold text-[#000000]">
                      {formatDate(initialData.createdAt)}
                    </span>
                  </div>
                  <div className="px-4 sm:px-6 py-3.5 flex flex-col min-[380px]:flex-row min-[380px]:items-center justify-between gap-1 min-[380px]:gap-4">
                    <span className="text-[#666666]">Last Sign-In</span>
                    <span className="font-semibold text-[#000000]">
                      {formatDate(initialData.lastSignInAt)}
                    </span>
                  </div>
                  <div className="px-4 sm:px-6 py-3.5 flex flex-col min-[380px]:flex-row min-[380px]:items-center justify-between gap-1 min-[380px]:gap-4 min-w-0">
                    <span className="text-[#666666] shrink-0">Account ID</span>
                    <span className="font-mono text-[11px] text-[#000000] break-all min-[380px]:truncate min-[380px]:max-w-[220px] sm:max-w-xs">
                      {initialData.userId}
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-6 bg-[#FAFAFA] border-t border-[#D1D1D6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#000000]">Sign out of all devices</p>
                    <p className="text-[11px] text-[#666666] mt-0.5 leading-relaxed">
                      Log out of every browser and phone where you are currently signed in.
                    </p>
                  </div>
                  <form
                    action={async () => {
                      setSigningOutAll(true);
                      await signOutAllDevices();
                    }}
                    className="w-full sm:w-auto shrink-0"
                  >
                    <button
                      type="submit"
                      disabled={signingOutAll}
                      className="min-h-[42px] w-full sm:w-auto px-4 py-2 border border-[#FFCCCC] bg-[#FFF0F0] hover:bg-[#CC0000] hover:text-[#FFFFFF] hover:border-[#CC0000] text-[#CC0000] text-[10px] font-bold uppercase tracking-widest transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <LogOut className="w-3.5 h-3.5 shrink-0" />
                      {signingOutAll ? "Signing Out..." : "Sign Out Everywhere"}
                    </button>
                  </form>
                </div>
              </section>

              {/* Danger Zone: Permanent Self-Service Account Deletion (Audit 12.3) */}
              <section className="bg-[#FFFFFF] border border-[#FFCCCC] min-w-0">
                <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#FFCCCC] bg-[#FFF5F5] flex items-center gap-2.5">
                  <Trash2 className="w-4 h-4 text-[#CC0000] shrink-0" />
                  <h2 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#CC0000]">
                    Delete Account &amp; Data
                  </h2>
                </div>

                <div className="p-4 sm:p-6">
                  <p className="text-xs sm:text-sm text-[#444444] leading-relaxed mb-4">
                    Permanently delete your AMALDA Legal account along with all uploaded contracts,
                    vector embeddings, and analysis history. This action cannot be undone.
                  </p>

                  {deleteState?.error && (
                    <div className="flex items-start gap-2.5 p-3.5 bg-[#FFF0F0] border border-[#FFCCCC] mb-4">
                      <AlertTriangle className="w-4 h-4 text-[#CC0000] shrink-0 mt-0.5" />
                      <p className="text-xs text-[#CC0000] font-semibold break-words">
                        {deleteState.error}
                      </p>
                    </div>
                  )}

                  {!showDeleteConfirm ? (
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(true)}
                      className="min-h-[42px] px-4 py-2 border border-[#CC0000] bg-[#FFFFFF] hover:bg-[#CC0000] text-[#CC0000] hover:text-[#FFFFFF] text-[10px] font-bold uppercase tracking-widest transition-colors inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                      Delete My Account
                    </button>
                  ) : (
                    <form
                      action={deleteAction}
                      className="p-4 bg-[#FFF5F5] border border-[#FFCCCC] flex flex-col gap-3 max-w-lg"
                    >
                      <label
                        htmlFor="delete-account-confirm"
                        className="text-[10px] font-bold uppercase tracking-widest text-[#CC0000]"
                      >
                        Type DELETE to permanently erase your account
                      </label>
                      <input
                        id="delete-account-confirm"
                        type="text"
                        name="confirmation"
                        required
                        autoComplete="off"
                        value={deleteInput}
                        onChange={(e) => setDeleteInput(e.target.value)}
                        placeholder="DELETE"
                        className="w-full min-h-[42px] border border-[#FFCCCC] bg-[#FFFFFF] px-3 py-2 text-sm text-[#000000] focus:outline-none focus:border-[#CC0000]"
                      />
                      <div className="flex flex-col sm:flex-row gap-2">
                        <button
                          type="submit"
                          disabled={isDeletePending || deleteInput.trim() !== "DELETE"}
                          className="min-h-[42px] px-5 py-2 bg-[#CC0000] hover:bg-[#990000] text-[#FFFFFF] text-[10px] font-bold uppercase tracking-widest transition-colors disabled:opacity-40 inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          {isDeletePending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          {isDeletePending ? "Deleting..." : "Confirm Permanent Deletion"}
                        </button>
                        <button
                          type="button"
                          disabled={isDeletePending}
                          onClick={() => {
                            setShowDeleteConfirm(false);
                            setDeleteInput("");
                          }}
                          className="min-h-[42px] px-4 py-2 border border-[#D1D1D6] bg-[#FFFFFF] text-[#000000] text-[10px] font-bold uppercase tracking-widest hover:bg-[#F4F4F6] transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
