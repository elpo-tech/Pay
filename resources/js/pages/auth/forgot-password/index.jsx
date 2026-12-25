import { Link, useForm } from "@inertiajs/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AuthLayout from "@/pages/others/auth/layout";

export default function ForgotPassword() {
  const form = useForm({ email: "" });

  const submit = (e) => {
    e.preventDefault();
    form.post("/reset-password");
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4">
      <h1 className="text-title-sm font-semibold text-gray-800 dark:text-white/90">
        Forgot password
      </h1>
      <form onSubmit={submit} className="space-y-4">
        <Input
          type="email"
          aria-label="Email"
          placeholder="Your email"
          required
          value={form.data.email}
          onChange={(e) => form.setData("email", e.target.value)}
        />
        {form.errors.email && <p className="text-sm text-red-500">{form.errors.email}</p>}
        <Button type="submit" className="w-full" disabled={form.processing}>
          {form.processing ? "Sending..." : "Send reset link"}
        </Button>
      </form>
      <Link href="/signin" className="text-sm text-brand-500">Back to sign in</Link>
    </div>
  );
}

ForgotPassword.layout = (page) => <AuthLayout>{page}</AuthLayout>;