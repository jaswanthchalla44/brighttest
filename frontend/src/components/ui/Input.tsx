import type { InputHTMLAttributes } from 'react';

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-input bg-background px-4 py-2 text-foreground shadow-sm transition focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring ${props.className ?? ''}`}
    />
  );
}