import { LINKS } from "@/config/site";
import { Link } from "@inertiajs/react";
import useAuthUser from "./use-auth-user";

// Uses a normal <a> for anchors and outside addresses, and Inertia's Link
// for pages inside this app (so navigation stays fast, with no full reload).
export default function SmartLink({ href = "#", children, ...props }) {
  const user = useAuthUser();

  // Someone who is already logged in never needs the sign-in or sign-up
  // pages, so every such link on the website goes to their dashboard.
  if (user && (href === LINKS.login || href === LINKS.register)) {
    href = "/dashboard";
  }

  const plain = /^(https?:)?\/\//.test(href) || /^(#|mailto:|tel:)/.test(href);
  if (plain) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}
