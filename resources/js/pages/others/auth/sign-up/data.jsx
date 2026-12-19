import { GoogleIcon, TwitterXIcon } from "@/icons";
export const socialProviders = [
  {
    id: "google",
    name: "Google",
    icon: <GoogleIcon className="size-5" />,
  },
  {
    id: "x",
    name: "X",
    icon: <TwitterXIcon className="size-5 fill-current" />,
  },
];
export const socialAuthData = socialProviders;
