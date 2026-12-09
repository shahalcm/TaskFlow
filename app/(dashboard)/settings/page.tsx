"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Bell,
  Lock,
  Monitor,
  Moon,
  Palette,
  Save,
  Settings as SettingsIcon,
  Sun,
  User,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button, Input, Select, Tabs } from "@/components/ui";
import {
  useChangePassword,
  useUpdatePreferences,
  useUpdateProfile,
  useUserPreferences,
} from "@/hooks";
import { getPasswordStrength } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setTheme, type ThemePreference } from "@/store/slices/ui.slice";
import type { NotificationPreferences } from "@/types";

type SettingsSection =
  | "general"
  | "profile"
  | "notifications"
  | "security"
  | "appearance";

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .regex(/[A-Z]/, "Include an uppercase letter")
      .regex(/\d/, "Include a number"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

const quickProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  jobTitle: z.string().trim().max(80).optional(),
  department: z.string().trim().max(80).optional(),
});

type QuickProfileValues = z.infer<typeof quickProfileSchema>;

const DEFAULT_NOTIF_PREFS: NotificationPreferences = {
  emailNotifications: true,
  taskAssigned: true,
  taskDeadlineReminder: true,
  taskCommentMention: true,
  projectUpdates: true,
  weeklyDigest: false,
};

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const currentTheme = useAppSelector((state) => state.ui.theme);

  const [section, setSection] = useState<SettingsSection>("general");
  const [generalOverrides, setGeneralOverrides] = useState<{
    language?: string;
    timezone?: string;
    compactMode?: boolean;
  }>({});
  const [notifOverrides, setNotifOverrides] = useState<
    Partial<NotificationPreferences>
  >({});

  const preferencesQuery = useUserPreferences();
  const updatePreferences = useUpdatePreferences();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();

  const language =
    generalOverrides.language ?? preferencesQuery.data?.language ?? "en-US";
  const timezone =
    generalOverrides.timezone ?? preferencesQuery.data?.timezone ?? "UTC";
  const compactMode =
    generalOverrides.compactMode ?? preferencesQuery.data?.compactMode ?? false;

  const notifPrefs: NotificationPreferences = {
    ...DEFAULT_NOTIF_PREFS,
    ...preferencesQuery.data?.notifications,
    ...notifOverrides,
  };

  const profileForm = useForm<QuickProfileValues>({
    resolver: zodResolver(quickProfileSchema),
    defaultValues: {
      fullName: user?.fullName ?? "",
      jobTitle: user?.jobTitle ?? "",
      department: user?.department ?? "",
    },
  });

  useEffect(() => {
    if (!user) return;
    profileForm.reset({
      fullName: user.fullName ?? "",
      jobTitle: user.jobTitle ?? "",
      department: user.department ?? "",
    });
  }, [profileForm, user]);

  const securityForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPasswordVal =
    useWatch({ control: securityForm.control, name: "newPassword" }) || "";
  const passwordStrength = getPasswordStrength(newPasswordVal);

  const handleSaveGeneral = () => {
    updatePreferences.mutate({
      language,
      timezone,
      compactMode,
    });
  };

  const handleSaveNotifications = () => {
    updatePreferences.mutate({
      notifications: notifPrefs,
    });
  };

  const handleThemeSelect = (theme: ThemePreference) => {
    dispatch(setTheme(theme));
    updatePreferences.mutate({ theme });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-main-text">
          Settings
        </h1>
        <p className="mt-1 text-sm text-secondary-text">
          Configure workspace behavior, notification channels, security, and
          visual appearance.
        </p>
      </div>

      <Tabs<SettingsSection>
        activeTab={section}
        onChange={setSection}
        items={[
          {
            id: "general",
            label: "General",
            icon: <SettingsIcon className="h-4 w-4" />,
          },
          {
            id: "profile",
            label: "Profile",
            icon: <User className="h-4 w-4" />,
          },
          {
            id: "notifications",
            label: "Notifications",
            icon: <Bell className="h-4 w-4" />,
          },
          {
            id: "security",
            label: "Security",
            icon: <Lock className="h-4 w-4" />,
          },
          {
            id: "appearance",
            label: "Appearance",
            icon: <Palette className="h-4 w-4" />,
          },
        ]}
      />

      {/* General Settings */}
      {section === "general" && (
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs max-w-2xl space-y-5">
          <div>
            <h2 className="text-base font-semibold text-main-text">
              General Settings
            </h2>
            <p className="text-xs text-secondary-text mt-0.5">
              Customize regional format and workspace density.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Language"
              value={language}
              onChange={(e) =>
                setGeneralOverrides((prev) => ({
                  ...prev,
                  language: e.target.value,
                }))
              }
              options={[
                { value: "en-US", label: "English (US)" },
                { value: "en-GB", label: "English (UK)" },
              ]}
            />
            <Select
              label="Timezone"
              value={timezone}
              onChange={(e) =>
                setGeneralOverrides((prev) => ({
                  ...prev,
                  timezone: e.target.value,
                }))
              }
              options={[
                { value: "UTC", label: "UTC (Coordinated Universal Time)" },
                { value: "America/New_York", label: "Eastern Time (ET)" },
                { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
                { value: "Europe/London", label: "London (GMT)" },
                { value: "Asia/Kolkata", label: "India Standard Time (IST)" },
              ]}
            />
          </div>

          <label className="flex items-center justify-between rounded-xl border border-border p-4 cursor-pointer hover:bg-surface-subtle/40">
            <div>
              <p className="text-sm font-medium text-main-text">
                Compact list density
              </p>
              <p className="text-xs text-secondary-text">
                Reduce vertical padding in task tables and lists.
              </p>
            </div>
            <input
              type="checkbox"
              checked={compactMode}
              onChange={(e) =>
                setGeneralOverrides((prev) => ({
                  ...prev,
                  compactMode: e.target.checked,
                }))
              }
              className="h-4 w-4 rounded border-border text-primary cursor-pointer"
            />
          </label>

          <div className="flex justify-end">
            <Button
              onClick={handleSaveGeneral}
              isLoading={updatePreferences.isPending}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Save General Settings
            </Button>
          </div>
        </div>
      )}

      {/* Profile Settings */}
      {section === "profile" && (
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs max-w-2xl space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-main-text">
                Profile Settings
              </h2>
              <p className="text-xs text-secondary-text mt-0.5">
                Update how your name and title appear across projects and
                comments.
              </p>
            </div>
            <Link
              href="/profile"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Full Profile
            </Link>
          </div>

          <form
            onSubmit={profileForm.handleSubmit((values) =>
              updateProfile.mutate(values)
            )}
            className="space-y-4"
          >
            <Input
              label="Full Name"
              error={profileForm.formState.errors.fullName?.message}
              {...profileForm.register("fullName")}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Job Title"
                {...profileForm.register("jobTitle")}
              />
              <Input
                label="Department"
                {...profileForm.register("department")}
              />
            </div>
            <div className="flex justify-end">
              <Button
                type="submit"
                isLoading={updateProfile.isPending}
                leftIcon={<Save className="h-4 w-4" />}
              >
                Save Profile Settings
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Notification Preferences */}
      {section === "notifications" && (
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs max-w-2xl space-y-5">
          <div>
            <h2 className="text-base font-semibold text-main-text">
              Notification Preferences
            </h2>
            <p className="text-xs text-secondary-text mt-0.5">
              Control which workspace updates trigger alerts.
            </p>
          </div>

          <div className="space-y-3">
            {(
              [
                {
                  key: "emailNotifications",
                  title: "Email Notifications",
                  desc: "Receive important workspace updates via email.",
                },
                {
                  key: "taskAssigned",
                  title: "New Task Assigned",
                  desc: "Notify me immediately when a task is assigned to me.",
                },
                {
                  key: "taskDeadlineReminder",
                  title: "Deadline Reminders",
                  desc: "Send alerts when task due dates are approaching.",
                },
                {
                  key: "taskCommentMention",
                  title: "Comments & Mentions",
                  desc: "Notify me when teammates comment on my tasks.",
                },
                {
                  key: "projectUpdates",
                  title: "Project Membership & Milestones",
                  desc: "Alerts for project status changes and team additions.",
                },
                {
                  key: "weeklyDigest",
                  title: "Weekly Productivity Digest",
                  desc: "Receive a weekly summary of completed tasks and upcoming work.",
                },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-4 rounded-xl border border-border p-4 cursor-pointer hover:bg-surface-subtle/40"
              >
                <div>
                  <p className="text-sm font-medium text-main-text">
                    {item.title}
                  </p>
                  <p className="text-xs text-secondary-text">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifPrefs[item.key]}
                  onChange={(e) =>
                    setNotifOverrides((prev) => ({
                      ...prev,
                      [item.key]: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-border text-primary cursor-pointer"
                />
              </label>
            ))}
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleSaveNotifications}
              isLoading={updatePreferences.isPending}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Save Notification Preferences
            </Button>
          </div>
        </div>
      )}

      {/* Security Settings */}
      {section === "security" && (
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs max-w-2xl space-y-5">
          <div>
            <h2 className="text-base font-semibold text-main-text">
              Security Settings
            </h2>
            <p className="text-xs text-secondary-text mt-0.5">
              Update your account password to keep your workspace secure.
            </p>
          </div>

          <form
            onSubmit={securityForm.handleSubmit((values) =>
              changePassword.mutate(
                {
                  currentPassword: values.currentPassword,
                  newPassword: values.newPassword,
                },
                { onSuccess: () => securityForm.reset() }
              )
            )}
            className="space-y-4"
          >
            <Input
              label="Current Password"
              type="password"
              autoComplete="current-password"
              error={securityForm.formState.errors.currentPassword?.message}
              {...securityForm.register("currentPassword")}
            />

            <div className="space-y-2">
              <Input
                label="New Password"
                type="password"
                autoComplete="new-password"
                error={securityForm.formState.errors.newPassword?.message}
                {...securityForm.register("newPassword")}
              />
              {newPasswordVal.length > 0 && (
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 rounded-full ${
                        passwordStrength.score >= step
                          ? passwordStrength.colorClass
                          : "bg-surface-subtle"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            <Input
              label="Confirm New Password"
              type="password"
              autoComplete="new-password"
              error={securityForm.formState.errors.confirmPassword?.message}
              {...securityForm.register("confirmPassword")}
            />

            <div className="flex justify-end">
              <Button
                type="submit"
                isLoading={changePassword.isPending}
                leftIcon={<Lock className="h-4 w-4" />}
              >
                Update Password
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Appearance Settings */}
      {section === "appearance" && (
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-2xs max-w-2xl space-y-5">
          <div>
            <h2 className="text-base font-semibold text-main-text">
              Appearance
            </h2>
            <p className="text-xs text-secondary-text mt-0.5">
              Choose how TaskFlow looks on this device.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {(
              [
                {
                  value: "light",
                  label: "Light Mode",
                  desc: "Clean white & slate surface",
                  icon: Sun,
                },
                {
                  value: "dark",
                  label: "Dark Mode",
                  desc: "Low-glare dark navy palette",
                  icon: Moon,
                },
                {
                  value: "system",
                  label: "System Default",
                  desc: "Follow OS theme setting",
                  icon: Monitor,
                },
              ] as const
            ).map((option) => {
              const Icon = option.icon;
              const selected = currentTheme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleThemeSelect(option.value)}
                  className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    selected
                      ? "border-primary bg-primary-soft/45 ring-2 ring-primary/20"
                      : "border-border bg-surface hover:border-primary/35"
                  }`}
                >
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-surface-subtle text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-semibold text-main-text">
                    {option.label}
                  </p>
                  <p className="mt-1 text-xs text-secondary-text">
                    {option.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
