"use client";

import { useState } from "react";

export function CopyButton({
  text,
  path,
  label,
  className = "",
}: {
  text?: string;
  path?: string;
  label: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const value = path ? `${window.location.origin}${path}` : (text ?? "");
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard API needs a secure context; plain http on a LAN IP doesn't have one.
      const el = document.createElement("textarea");
      el.value = value;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button type="button" onClick={copy} className={className}>
      {copied ? "Copiado!" : label}
    </button>
  );
}
