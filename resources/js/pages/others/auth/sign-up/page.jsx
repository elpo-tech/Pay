import { PageMeta } from "@/components/shared/page-meta";
import SignUp from "./index";
export default function SignUpPage() {
  return (
    <>
      <PageMeta
        title="Sign Up | ELPO PAY"
        description="Create a new ELPO Pay account to manage event tickets, fundraising campaigns, voting contests, and transactions. Get started quickly with our simple registration process."
      />
      <SignUp />
    </>
  );
}
