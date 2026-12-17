import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

// Plain building blocks without any design. Styling can be added here later in one place.

export function Button(props: ComponentProps<"button">) {
  return <button {...props} />;
}

export function ButtonLink(props: ComponentProps<typeof Link>) {
  return <Link {...props} />;
}

export function Field({
  label,
  error,
  hint,
  ...props
}: ComponentProps<"input"> & { label: string; error?: string; hint?: string }) {
  const id = props.id ?? props.name;
  return (
    <p>
      <label htmlFor={id}>{label}</label>
      <br />
      <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...props} />
      {error ? (
        <>
          <br />
          <span id={`${id}-error`} style={{ color: "red" }}>
            {error}
          </span>
        </>
      ) : hint ? (
        <>
          <br />
          <small>{hint}</small>
        </>
      ) : null}
    </p>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <div style={{ border: "1px solid #ccc", padding: 8, margin: "8px 0" }}>{children}</div>;
}

export function Logo() {
  return <Link href="/">Prostir</Link>;
}

export function FormError({ message }: { message?: string }) {
  return message ? (
    <p role="alert" style={{ color: "red" }}>
      {message}
    </p>
  ) : null;
}
