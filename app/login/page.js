import AuthForm from "@/components/auth/AuthForm";

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  return (
    <AuthForm
      mode="login"
      verified={params?.verified === "1"}
    />
  );
}