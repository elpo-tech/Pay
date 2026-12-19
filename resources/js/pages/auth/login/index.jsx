import AuthLayout from "@/pages/others/auth/layout";
import SignInPage from "@/pages/others/auth/sign-in/page";

export default function Login() {
  return <SignInPage />;
}

Login.layout = (page) => <AuthLayout>{page}</AuthLayout>;
