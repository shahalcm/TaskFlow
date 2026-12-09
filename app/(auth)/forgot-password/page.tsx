"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button, Input } from "@/components/ui";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/features/auth/schemas";
import { useForgotPassword } from "@/hooks";
import { getApiErrorMessage } from "@/lib/axios";

export default function ForgotPasswordPage() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const forgotMutation = useForgotPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = (values: ForgotPasswordFormValues) => {
    forgotMutation.mutate(values.email, {
      onSuccess: () => {
        setSubmittedEmail(values.email);
      },
    });
  };

  if (submittedEmail) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm text-center space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-success">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-main-text">Check your inbox</h2>
          <p className="mt-2 text-sm text-secondary-text leading-relaxed">
            If an account exists for{" "}
            <span className="font-semibold text-main-text">{submittedEmail}</span>
            , we have sent password reset instructions.
          </p>
        </div>
        <div className="flex flex-col gap-2.5 pt-2">
          <Button
            variant="outline"
            onClick={() => setSubmittedEmail(null)}
            className="w-full"
          >
            Try another email address
          </Button>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-main-text">
          Reset your password
        </h2>
        <p className="mt-1.5 text-sm text-secondary-text">
          Enter the email associated with your account and we&apos;ll send a
          secure reset link.
        </p>
      </div>

      {forgotMutation.isError && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/40 px-3.5 py-3 text-xs text-danger">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            {getApiErrorMessage(
              forgotMutation.error,
              "Unable to process password reset request."
            )}
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register("email")}
        />

        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={forgotMutation.isPending}
        >
          Send reset link
        </Button>
      </form>

      <div className="mt-6 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary-text hover:text-main-text"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Return to sign in
        </Link>
      </div>
    </div>
  );
}
