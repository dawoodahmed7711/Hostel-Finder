import AuthForm from "@/components/auth/AuthForm";

export default async function SignupPage({ searchParams }) {
  const params = await searchParams;
  const initialRole = params?.role === "hostelOwner" ? "hostelOwner" : "user";
  return <AuthForm mode="signup" initialRole={initialRole} />;
}