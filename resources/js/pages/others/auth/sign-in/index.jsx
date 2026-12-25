import { Link } from "@inertiajs/react";
import { cn } from "@/utils";
import SignInFormFields from "./form";
import SignInHeader from "./header";
import AuthDivider from "../divider";
import { SocialButtons } from "./social-button";
import { socialProviders } from "./data";
export default function SignIn() {
  return (
    <div className={cn("flex w-full flex-1 flex-col lg:w-1/2")}>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div>
          <SignInHeader />

          <div>

            <SocialButtons
  providers={socialProviders.filter((p) => p.id === "google")}
  className="sm:grid-cols-1"
  onSelectProvider={() => (window.location.href = "/auth/google/redirect")}
/>
<AuthDivider />
            <SignInFormFields />

            <div className="mt-5">
              <p className="text-center text-sm font-normal text-gray-700 sm:text-start dark:text-gray-400">
                Don&apos;t have an account?{" "}
                <Link
                  href="/signup"
                  className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                >
                  Sign Up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
