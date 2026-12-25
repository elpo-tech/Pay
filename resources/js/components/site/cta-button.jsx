import { LINKS } from "@/config/site";
import ButtonLink from "./button-link";
import useAuthUser from "./use-auth-user";

// The main button: "Get started" for visitors, "Dashboard" for logged-in people.
export default function CtaButton({
  children = "Get started",
  loggedInLabel = "Dashboard",
  ...props
}) {
  const user = useAuthUser();

  return (
    <ButtonLink href={user ? "/dashboard" : LINKS.register} {...props}>
      {user ? loggedInLabel : children}
    </ButtonLink>
  );
}
