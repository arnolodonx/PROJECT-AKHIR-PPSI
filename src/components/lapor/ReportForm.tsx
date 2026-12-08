"use client";

import { AlertCircle, ImagePlus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { SubmitReportField, SubmitReportResult } from "@/app/actions/reports";
import { Button } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Field } from "@/components/ui/Field";
import {
  BANDAR_LAMPUNG_KECAMATAN,
  CATEGORY_EXAMPLES,
  CATEGORY_LABELS,
  REPORT_CATEGORIES,
  type ReportCategory,
} from "@/lib/constants";
import { COPY } from "@/lib/copy";
import { formatFileSize, MAX_PHOTO_BYTES } from "@/lib/photo";
import { reportSubmissionSchema } from "@/lib/validation";
import { ConfirmationView } from "./ConfirmationView";

interface ReportFormProps {
  action: (formData: FormData) => Promise<SubmitReportResult>;
}

interface FormValues {
  category: ReportCategory | "";
  title: string;
  description: string;
  kecamatan: string;
  kelurahan: string;
  address_detail: string;
  incident_date: string;
}

const INITIAL_VALUES: FormValues = {
  category: "",
  title: "",
  description: "",
  kecamatan: "",
  kelurahan: "",
  address_detail: "",
  incident_date: "",
};

const FIELD_IDS: Record<SubmitReportField, string> = {
  category: "field-category",
  title: "field-title",
  description: "field-description",
  kecamatan: "field-kecamatan",
  kelurahan: "field-kelurahan",
  address_detail: "field-address-detail",
  incident_date: "field-incident-date",
  photo: "field-photo",
};

const FIELD_LABELS: Record<SubmitReportField, string> = {
  category: COPY.reportForm.categoryLabel,
  title: COPY.reportForm.titleLabel,
  description: COPY.reportForm.descriptionLabel,
  kecamatan: COPY.reportForm.kecamatanLabel,
  kelurahan: COPY.reportForm.kelurahanLabel,
  address_detail: COPY.reportForm.addressDetailLabel,
  incident_date: COPY.reportForm.incidentDateLabel,
  photo: COPY.reportForm.photoLabel,
};

function getTodayJakarta(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function ReportForm({ action }: ReportFormProps) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<SubmitReportField, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");

  const summaryRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  if (submittedCode) {
    return <ConfirmationView trackingCode={submittedCode} />;
  }

  function validateSingleField(field: keyof FormValues, nextValues: FormValues) {
    const parsed = reportSubmissionSchema.safeParse({
      ...nextValues,
      website: "",
    });
    if (parsed.success) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
      return;
    }

    const issue = parsed.error.issues.find((item) => item.path[0] === field);
    setFieldErrors((prev) => {
      const copy = { ...prev };
      if (issue) {
        copy[field] = issue.message;
      } else {
        delete copy[field];
      }
      return copy;
    });
  }

  function handlePhotoChange(file: File | null) {
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
      setPhotoPreviewUrl(null);
    }

    if (!file) {
      setPhotoFile(null);
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy.photo;
        return copy;
      });
      return;
    }

    setPhotoFile(file);

    if (file.size > MAX_PHOTO_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        photo: "Ukuran foto maksimal 2 MB. Perkecil foto lalu pilih ulang.",
      }));
      return;
    }

    setFieldErrors((prev) => {
      const copy = { ...prev };
      delete copy.photo;
      return copy;
    });

    if (typeof URL.createObjectURL === "function") {
      setPhotoPreviewUrl(URL.createObjectURL(file));
    }
  }

  function handleRemovePhoto() {
    handlePhotoChange(null);
    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  }

  function focusErrorSummary() {
    requestAnimationFrame(() => {
      summaryRef.current?.focus();
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setFormError(null);

    const parsed = reportSubmissionSchema.safeParse({
      ...values,
      website: honeypot,
    });

    const nextErrors: Partial<Record<SubmitReportField, string>> = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as SubmitReportField | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
    }

    if (photoFile && photoFile.size > MAX_PHOTO_BYTES) {
      nextErrors.photo = "Ukuran foto maksimal 2 MB. Perkecil foto lalu pilih ulang.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      focusErrorSummary();
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const payload = new FormData();
      payload.set("category", values.category);
      payload.set("title", values.title);
      payload.set("description", values.description);
      payload.set("kecamatan", values.kecamatan);
      payload.set("kelurahan", values.kelurahan);
      payload.set("address_detail", values.address_detail);
      payload.set("incident_date", values.incident_date);
      payload.set("website", honeypot);
      if (photoFile) {
        payload.set("photo", photoFile);
      }

      const result = await action(payload);

      if (result.status === "success") {
        setSubmittedCode(result.trackingCode);
        return;
      }

      if (result.status === "validation_error") {
        setFieldErrors(result.fieldErrors);
        if (result.formError) setFormError(result.formError);
        focusErrorSummary();
        return;
      }

      if (result.status === "error") {
        setFormError(result.formError);
        focusErrorSummary();
      }
    } catch {
      setFormError(COPY.reportForm.serverError);
      focusErrorSummary();
    } finally {
      setIsSubmitting(false);
    }
  }

  const errorEntries = (Object.keys(fieldErrors) as SubmitReportField[])
    .filter((key) => Boolean(fieldErrors[key]))
    .map((key) => ({
      field: key,
      id: FIELD_IDS[key],
      label: FIELD_LABELS[key],
      message: fieldErrors[key] as string,
    }));

  const hasErrors = errorEntries.length > 0 || Boolean(formError);

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto max-w-[640px] space-y-6"
      aria-describedby={hasErrors ? "form-error-summary" : undefined}
    >
      {hasErrors ? (
        <div
          id="form-error-summary"
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-[10px] border border-merah-rambu bg-merah-rambu-bg p-4 text-aspal"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              size={20}
              strokeWidth={1.75}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-merah-rambu"
            />
            <div className="space-y-2">
              <p className="font-semibold text-merah-rambu">
                {formError ?? COPY.reportForm.errorSummaryTitle}
              </p>
              {errorEntries.length > 0 ? (
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {errorEntries.map((item) => (
                    <li key={item.field}>
                      <a
                        href={`#${item.id}`}
                        className="font-semibold text-aspal underline underline-offset-2"
                      >
                        {item.label}: {item.message}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* Honeypot anti-spam tersembunyi */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="field-website">Situs web</label>
        <input
          id="field-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {/* Bagian 1: Apa masalahnya? */}
      <section
        aria-labelledby="section-what-heading"
        className="space-y-5 rounded-[10px] border border-garis bg-kertas p-5 sm:p-6"
      >
        <h2
          id="section-what-heading"
          className="border-b border-garis pb-3 text-lg font-bold text-aspal"
        >
          1. {COPY.reportForm.sectionWhat}
        </h2>

        <div className="space-y-2" id={FIELD_IDS.category}>
          <p className="text-base font-semibold text-aspal">
            {COPY.reportForm.categoryLabel}
            <span className="ml-1 text-merah-rambu" aria-hidden="true">
              *
            </span>
          </p>
          <div
            role="radiogroup"
            aria-label={COPY.reportForm.categoryLabel}
            aria-invalid={fieldErrors.category ? true : undefined}
            aria-describedby={fieldErrors.category ? "category-error" : undefined}
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
          >
            {REPORT_CATEGORIES.map((category) => {
              const checked = values.category === category;
              return (
                <label
                  key={category}
                  className={[
                    "flex min-h-[44px] cursor-pointer items-start gap-3 rounded-[6px] p-3.5 transition-colors",
                    checked
                      ? "border-2 border-hijau-rambu bg-permukaan"
                      : "border border-garis bg-kertas hover:bg-permukaan",
                  ].join(" ")}
                >
                  <input
                    type="radio"
                    name="category"
                    value={category}
                    checked={checked}
                    onChange={() => {
                      const next = { ...values, category };
                      setValues(next);
                      validateSingleField("category", next);
                    }}
                    className="mt-1 h-4 w-4 accent-hijau-rambu"
                  />
                  <div className="space-y-0.5">
                    <span className="flex items-center gap-2 text-base font-semibold text-aspal">
                      <CategoryIcon category={category} />
                      <span>{CATEGORY_LABELS[category]}</span>
                    </span>
                    <span className="block text-sm text-batu">{CATEGORY_EXAMPLES[category]}</span>
                  </div>
                </label>
              );
            })}
          </div>
          {fieldErrors.category ? (
            <p id="category-error" role="alert" className="text-sm font-semibold text-merah-rambu">
              {fieldErrors.category}
            </p>
          ) : null}
        </div>

        <Field
          id={FIELD_IDS.title}
          label={COPY.reportForm.titleLabel}
          required
          error={fieldErrors.title}
        >
          {({ inputProps }) => (
            <input
              {...inputProps}
              name="title"
              type="text"
              maxLength={120}
              placeholder={COPY.reportForm.titlePlaceholder}
              value={values.title}
              onChange={(e) => setValues((prev) => ({ ...prev, title: e.target.value }))}
              onBlur={() => validateSingleField("title", values)}
            />
          )}
        </Field>

        <Field
          id={FIELD_IDS.description}
          label={COPY.reportForm.descriptionLabel}
          required
          error={fieldErrors.description}
        >
          {({ inputProps }) => (
            <div>
              <textarea
                {...inputProps}
                name="description"
                rows={4}
                maxLength={1000}
                placeholder={COPY.reportForm.descriptionPlaceholder}
                value={values.description}
                onChange={(e) => setValues((prev) => ({ ...prev, description: e.target.value }))}
                onBlur={() => validateSingleField("description", values)}
              />
              <div className="mt-1 flex justify-between text-sm text-batu">
                <span>Minimal 20 karakter</span>
                <span className="tabular-nums">{values.description.trim().length} / 1000</span>
              </div>
            </div>
          )}
        </Field>
      </section>

      {/* Bagian 2: Di mana lokasinya? */}
      <section
        aria-labelledby="section-where-heading"
        className="space-y-5 rounded-[10px] border border-garis bg-kertas p-5 sm:p-6"
      >
        <h2
          id="section-where-heading"
          className="border-b border-garis pb-3 text-lg font-bold text-aspal"
        >
          2. {COPY.reportForm.sectionWhere}
        </h2>

        <Field
          id={FIELD_IDS.kecamatan}
          label={COPY.reportForm.kecamatanLabel}
          required
          error={fieldErrors.kecamatan}
        >
          {({ inputProps }) => (
            <select
              {...inputProps}
              name="kecamatan"
              value={values.kecamatan}
              onChange={(e) => {
                const next = { ...values, kecamatan: e.target.value };
                setValues(next);
                validateSingleField("kecamatan", next);
              }}
              onBlur={() => validateSingleField("kecamatan", values)}
            >
              <option value="">{COPY.reportForm.kecamatanPlaceholder}</option>
              {BANDAR_LAMPUNG_KECAMATAN.map((kec) => (
                <option key={kec} value={kec}>
                  {kec}
                </option>
              ))}
            </select>
          )}
        </Field>

        <Field
          id={FIELD_IDS.kelurahan}
          label={COPY.reportForm.kelurahanLabel}
          error={fieldErrors.kelurahan}
        >
          {({ inputProps }) => (
            <input
              {...inputProps}
              name="kelurahan"
              type="text"
              maxLength={80}
              placeholder={COPY.reportForm.kelurahanPlaceholder}
              value={values.kelurahan}
              onChange={(e) => setValues((prev) => ({ ...prev, kelurahan: e.target.value }))}
              onBlur={() => validateSingleField("kelurahan", values)}
            />
          )}
        </Field>

        <Field
          id={FIELD_IDS.address_detail}
          label={COPY.reportForm.addressDetailLabel}
          required
          error={fieldErrors.address_detail}
        >
          {({ inputProps }) => (
            <input
              {...inputProps}
              name="address_detail"
              type="text"
              maxLength={300}
              placeholder={COPY.reportForm.addressDetailPlaceholder}
              value={values.address_detail}
              onChange={(e) => setValues((prev) => ({ ...prev, address_detail: e.target.value }))}
              onBlur={() => validateSingleField("address_detail", values)}
            />
          )}
        </Field>

        <Field
          id={FIELD_IDS.incident_date}
          label={COPY.reportForm.incidentDateLabel}
          error={fieldErrors.incident_date}
        >
          {({ inputProps }) => (
            <input
              {...inputProps}
              name="incident_date"
              type="date"
              max={getTodayJakarta()}
              value={values.incident_date}
              onChange={(e) => setValues((prev) => ({ ...prev, incident_date: e.target.value }))}
              onBlur={() => validateSingleField("incident_date", values)}
            />
          )}
        </Field>
      </section>

      {/* Bagian 3: Ada foto? */}
      <section
        aria-labelledby="section-photo-heading"
        className="space-y-4 rounded-[10px] border border-garis bg-kertas p-5 sm:p-6"
      >
        <h2
          id="section-photo-heading"
          className="border-b border-garis pb-3 text-lg font-bold text-aspal"
        >
          3. {COPY.reportForm.sectionPhoto}
        </h2>

        <div className="space-y-2">
          <span className="block text-base font-semibold text-aspal">
            {COPY.reportForm.photoLabel}
          </span>
          <input
            ref={photoInputRef}
            id={FIELD_IDS.photo}
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label={COPY.reportForm.photoLabel}
            aria-invalid={fieldErrors.photo ? true : undefined}
            aria-describedby={fieldErrors.photo ? "photo-hint photo-error" : "photo-hint"}
            onChange={(e) => handlePhotoChange(e.target.files?.[0] ?? null)}
            className="peer sr-only"
          />
          <label
            htmlFor={FIELD_IDS.photo}
            className={[
              "flex min-h-[56px] cursor-pointer items-center gap-3 rounded-[6px] border border-dashed bg-permukaan px-4 py-3 text-base font-semibold text-aspal transition-colors hover:bg-kertas",
              "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-hijau-rambu",
              fieldErrors.photo ? "border-merah-rambu" : "border-garis",
            ].join(" ")}
          >
            <ImagePlus
              size={20}
              strokeWidth={1.75}
              aria-hidden="true"
              className="shrink-0 text-hijau-rambu"
            />
            <span>
              {photoFile ? `Ganti foto (${photoFile.name})` : "Pilih foto dari perangkat"}
            </span>
          </label>
          <p id="photo-hint" className="text-sm text-batu">
            {COPY.reportForm.photoPrivacyHint}
          </p>
          {fieldErrors.photo ? (
            <p id="photo-error" role="alert" className="text-sm font-semibold text-merah-rambu">
              {fieldErrors.photo}
            </p>
          ) : null}
        </div>

        {photoFile ? (
          <div className="space-y-3 rounded-[6px] border border-garis bg-permukaan p-3.5">
            {photoPreviewUrl && !fieldErrors.photo ? (
              // Blob URL lokal pratinjau sebelum unggah ke server
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoPreviewUrl}
                alt="Pratinjau foto laporan"
                className="max-h-64 w-full rounded-[6px] border border-garis object-cover"
              />
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-aspal">
                {photoFile.name} ({formatFileSize(photoFile.size)})
              </p>
              <Button type="button" variant="secondary" onClick={handleRemovePhoto}>
                <Trash2 size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>{COPY.reportForm.removePhoto}</span>
              </Button>
            </div>
          </div>
        ) : null}
      </section>

      <div className="sticky bottom-0 z-10 -mx-4 border-t border-garis bg-kertas px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
        <Button
          type="submit"
          variant="primary"
          isLoading={isSubmitting}
          loadingText={COPY.reportForm.submittingButton}
          className="w-full sm:w-auto"
        >
          {COPY.reportForm.submitButton}
        </Button>
      </div>
    </form>
  );
}
