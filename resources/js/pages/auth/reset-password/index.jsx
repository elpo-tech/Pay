import { useForm } from "@inertiajs/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AuthLayout from "@/pages/others/auth/layout";

export default function ResetPassword({ token, email }) {
  const form = useForm({ token, email, password: "", password_confirmation: "" });

  const submit = (e) => {
    e.preventDefault();
    form.post("/new-password");
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4">
      <h1 className="text-title-sm font-semibold text-gray-800 dark:text-white/90">
        Choose a new password
      </h1>
      <form onSubmit={submit} className="space-y-4">
        <Input
          type="password"
          aria-label="New password"
          placeholder="New password (8+ characters)"
          value={form.data.password}
          onChange={(e) => form.setData("password", e.target.value)}
        />
        <Input
          type="password"
          aria-label="Confirm password"
          placeholder="Confirm new password"
          value={form.data.password_confirmation}
          onChange={(e) => form.setData("password_confirmation", e.target.value)}
        />
        {Object.values(form.errors).map((error) => (
          <p key={error} className="text-sm text-red-500">{error}</p>
        ))}
        <Button type="submit" className="w-full" disabled={form.processing}>
          {form.processing ? "Saving..." : "Save password"}
        </Button>
      </form>
    </div>
  );
}

ResetPassword.layout = (page) => <AuthLayout>{page}</AuthLayout>;