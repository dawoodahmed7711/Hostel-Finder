import PasswordRecoveryForm from "@/components/auth/PasswordRecoveryForm";

export default async function ResetPasswordPage({ searchParams }) {
  const params = await searchParams;
  const token = typeof params?.token === "string" ? params.token : "";
  return <PasswordRecoveryForm mode="reset" token={token} />;
}
