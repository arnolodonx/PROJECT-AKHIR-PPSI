"use client";

import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { AdminLoginResult } from "@/app/actions/admin";
import { Button } from "@/components/ui/Button";
import { CONTROL_BASE_CLASS, Field } from "@/components/ui/Field";
import { COPY } from "@/lib/copy";

interface AdminLoginFormProps {
  action: (formData: FormData) => Promise<AdminLoginResult>;
}

export function AdminLoginForm({ action }: AdminLoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setError(null);
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.set("email", email);
      formData.set("password", password);
      const result = await action(formData);
      if (result?.error) {
        setError(result.error);
      }
    } catch (err) {
      const digest = (err as { digest?: string } | null)?.digest;
      if (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT")) {
        throw err;
      }
      setError(COPY.adminLogin.systemError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[6px] border border-merah-rambu bg-merah-rambu-bg p-3.5 text-sm font-semibold text-merah-rambu"
        >
          <AlertCircle size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      <Field id="admin-email" label={COPY.adminLogin.emailLabel} required>
        {({ inputProps }) => (
          <input
            {...inputProps}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="admin@laporkota.example"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        )}
      </Field>

      <Field id="admin-password" label={COPY.adminLogin.passwordLabel} required>
        {({ inputProps }) => (
          <div className="relative">
            <input
              {...inputProps}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${CONTROL_BASE_CLASS} border-garis pr-14`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-pressed={showPassword}
              aria-label={
                showPassword ? COPY.adminLogin.hidePassword : COPY.adminLogin.showPassword
              }
              title={showPassword ? COPY.adminLogin.hidePassword : COPY.adminLogin.showPassword}
              className="absolute right-1 top-1/2 inline-flex h-[40px] w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-[6px] text-batu hover:bg-permukaan hover:text-aspal"
            >
              {showPassword ? (
                <EyeOff size={20} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Eye size={20} strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </Field>

      <Button
        type="submit"
        variant="primary"
        isLoading={isSubmitting}
        loadingText={COPY.adminLogin.submittingButton}
        className="w-full"
      >
        {COPY.adminLogin.submitButton}
      </Button>
    </form>
  );
}
