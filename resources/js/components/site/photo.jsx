import { cn } from "@/utils";

// To use a real picture: put your file in public/images/site/ with the same
// name (e.g. hero-main.jpg) and change the file name where <Photo> is used.
export default function Photo({ src, alt = "", className, ...props }) {
  return (
    <img
      src={`/images/site/${src}`}
      alt={alt}
      loading="lazy"
      className={cn("size-full object-cover", className)}
      {...props}
    />
  );
}
