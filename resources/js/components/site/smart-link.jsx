import { Link } from "@inertiajs/react";

// Uses a normal <a> for anchors and outside addresses, and Inertia's Link
// for pages inside this app (so navigation stays fast, with no full reload).
export default function SmartLink({ href = "#", children, ...props }) {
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
