import { Link } from "@inertiajs/react";
import { ChevronLeftIcon } from "@/icons";
import { cn } from "@/utils";
import AuthDivider from "../divider";
import SignUpFormFields from "./form";
import SignUpHeader from "./header";
import { SocialButtons } from "./social-button";
import { socialProviders } from "./data";
export default function SignUp() {
  return (
    <div
      className={cn(
        "no-scrollbar flex w-full flex-1 flex-col overflow-y-auto lg:w-1/2",
      )}
    >
      <div className="mx-auto mb-5 w-full max-w-md sm:pt-10">
       
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div>
          <SignUpHeader />

          <div>
         <SocialButtons
  providers={socialProviders.filter((p) => p.id === "google")}
  className="sm:grid-cols-1"
  onSelectProvider={() => (window.location.href = "/auth/google/redirect")}
/>
            <AuthDivider />
            <SignUpFormFields />

            <div className="mt-5">
              <p className="text-center text-sm font-normal text-gray-700 sm:text-start dark:text-gray-400">
                Already have an account?{" "}
                <Link
                  href="/signin"
                  className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                >
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
