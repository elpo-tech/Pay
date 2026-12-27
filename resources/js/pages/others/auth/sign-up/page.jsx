import { PageMeta } from "@/components/shared/page-meta";
import SignUp from "./index";
export default function SignUpPage() {
    return (
        <>
            <PageMeta
                title="Sign Up"
                description="Create a new ELPO PAY account to manage event tickets, fundraising campaigns, voting contests, and transactions. Get started quickly with our simple registration process."
            />
            <SignUp />
        </>
    );
}
