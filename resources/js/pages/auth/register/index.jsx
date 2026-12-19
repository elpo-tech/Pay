import AuthLayout from "@/pages/others/auth/layout";
import SignUpPage from "@/pages/others/auth/sign-up/page";

export default function Register() {
  return <SignUpPage />;
}

Register.layout = (page) => <AuthLayout>{page}</AuthLayout>;
