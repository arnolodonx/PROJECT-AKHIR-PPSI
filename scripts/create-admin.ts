import { createClient } from "@supabase/supabase-js";
import { loadEnvFile, requireEnv } from "./env";

async function main() {
  loadEnvFile(".env.local");

  const supabaseUrl = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
  const serviceRoleKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");
  const adminEmail = requireEnv("ADMIN_EMAIL").toLowerCase();
  const adminPassword = requireEnv("ADMIN_PASSWORD");

  if (adminPassword.length < 8) {
    throw new Error("ADMIN_PASSWORD minimal 8 karakter.");
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Check if user already exists
  const { data: listData, error: listError } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });

  if (listError) {
    throw new Error(`Gagal memeriksa daftar pengguna: ${listError.message}`);
  }

  const existingUser = listData.users.find((user) => user.email?.toLowerCase() === adminEmail);

  let userId: string;

  if (existingUser) {
    userId = existingUser.id;
    const { error: updateError } = await supabase.auth.admin.updateUserById(userId, {
      password: adminPassword,
      email_confirm: true,
    });
    if (updateError) {
      throw new Error(`Gagal memperbarui kredensial admin: ${updateError.message}`);
    }
    console.log(`Akun auth admin ditemukan (${adminEmail}), kata sandi diperbarui.`);
  } else {
    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
    });
    if (createError || !created.user) {
      throw new Error(`Gagal membuat akun admin: ${createError?.message ?? "Unknown error"}`);
    }
    userId = created.user.id;
    console.log(`Akun auth admin baru dibuat untuk ${adminEmail}.`);
  }

  const { error: adminInsertError } = await supabase
    .from("admins")
    .upsert({ user_id: userId, role: "admin" }, { onConflict: "user_id" });

  if (adminInsertError) {
    throw new Error(`Gagal mendaftarkan admin di tabel admins: ${adminInsertError.message}`);
  }

  console.log(`Admin terdaftar di tabel public.admins (user_id: ${userId}).`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
