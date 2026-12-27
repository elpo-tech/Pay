import { PageMeta } from "@/components/shared/page-meta";
import SignIn from "./index";
export default function SignInPage() {
    return (
        <>
            <PageMeta
                title="Sign In"
                description="Sign in to your ELPO PAY account to manage event tickets, fundraising campaigns, voting contests, and transactions. Access your dashboard securely and easily."
            />
            <SignIn />
        </>
    );
}
