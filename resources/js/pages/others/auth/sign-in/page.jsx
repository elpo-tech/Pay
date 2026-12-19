import { PageMeta } from "@/components/shared/page-meta";
import SignIn from "./index";
export default function SignInPage() {
  return (
    <>
      <PageMeta
        title="Sign In | ELPO PAY"
        description="Sign in to your ELPO Pay account to manage event tickets, fundraising campaigns, voting contests, and transactions. Access your dashboard securely and easily."
      />
      <SignIn />
    </>
  );
}
