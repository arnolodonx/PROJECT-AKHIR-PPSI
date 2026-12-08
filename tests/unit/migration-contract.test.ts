import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

describe("Kontrak migrasi SQL, RLS, dan seed Fase 1", () => {
  const migrationPath = path.resolve(
    process.cwd(),
    "supabase/migrations/20261208000001_init_laporkota.sql"
  );
  const seedSqlPath = path.resolve(process.cwd(), "supabase/seed.sql");
  const configTomlPath = path.resolve(process.cwd(), "supabase/config.toml");

  const migrationSql = fs.readFileSync(migrationPath, "utf8");
  const seedSql = fs.readFileSync(seedSqlPath, "utf8");
  const configToml = fs.readFileSync(configTomlPath, "utf8");

  it("mengaktifkan RLS pada seluruh tabel dan mencabut akses anon", () => {
    expect(migrationSql).toContain("ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;");
    expect(migrationSql).toContain("ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;");
    expect(migrationSql).toContain("ALTER TABLE public.status_history ENABLE ROW LEVEL SECURITY;");

    expect(migrationSql).toContain("REVOKE ALL ON public.admins FROM anon;");
    expect(migrationSql).toContain("REVOKE ALL ON public.reports FROM anon;");
    expect(migrationSql).toContain("REVOKE ALL ON public.status_history FROM anon;");
  });

  it("mendefinisikan fungsi transaksional change_report_status dengan row lock FOR UPDATE", () => {
    expect(migrationSql).toContain("CREATE OR REPLACE FUNCTION public.change_report_status(");
    expect(migrationSql).toContain("FOR UPDATE");
    expect(migrationSql).toContain("RAISE EXCEPTION");
    expect(migrationSql).toContain("SET search_path = public");
  });

  it("membuat bucket privat report-photos tanpa akses publik", () => {
    expect(migrationSql).toContain("'report-photos'");
    expect(migrationSql).toContain("false");
    expect(migrationSql).toContain("2097152");
  });

  it("mematikan sign-up publik pada supabase/config.toml", () => {
    expect(configToml).toMatch(/enable_signup\s*=\s*false/);
  });

  it("seed.sql mencakup 12 laporan, semua 4 kategori, dan semua 5 status", () => {
    const insertMatches = seedSql.match(/INSERT INTO public\.reports/g) ?? [];
    expect(insertMatches).toHaveLength(12);

    for (const category of ["JALAN_TROTOAR", "LAMPU_JALAN", "DRAINASE", "FASILITAS_UMUM"]) {
      expect(seedSql).toContain(`'${category}'`);
    }

    for (const status of ["MENUNGGU", "DITINJAU", "DIPROSES", "SELESAI", "DITOLAK"]) {
      expect(seedSql).toContain(`'${status}'`);
    }
  });
});
