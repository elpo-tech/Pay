import { useState } from "react";

const button = "rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:border-brand-500 hover:text-brand-500 dark:border-gray-700 dark:text-gray-300";

export default function ShareLink({ link, title }) {
  const [copied, setCopied] = useState(false);
  const url = encodeURIComponent(link);
  const text = encodeURIComponent(title);

  const copy = () =>
    navigator.clipboard?.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });

  return (
    <div className="space-y-3">
      <input readOnly value={link} aria-label="Link" onFocus={(e) => e.target.select()}
        className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600 dark:border-gray-800 dark:bg-white/5 dark:text-gray-300" />
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} onClick={copy}>{copied ? "Copied ✓" : "Copy link"}</button>
        <a className={button} target="_blank" rel="noreferrer" href={`https://wa.me/?text=${text}%20${url}`}>WhatsApp</a>
        <a className={button} target="_blank" rel="noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${url}`}>Facebook</a>
        <a className={button} target="_blank" rel="noreferrer" href={`https://twitter.com/intent/tweet?text=${text}&url=${url}`}>X</a>
      </div>
    </div>
  );
}