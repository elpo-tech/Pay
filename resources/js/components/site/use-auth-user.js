import { usePage } from "@inertiajs/react";

// The logged-in person, or null when nobody is logged in.
// Laravel shares it with every page (see HandleInertiaRequests.php).
export default function useAuthUser() {
  return usePage().props.auth?.user ?? null;
}
