import type { ButtonHTMLAttributes } from 'react';

const looks = {
  solid: 'border-action bg-action text-on-action',
  outline: 'border-border',
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { look?: keyof typeof looks };

export const Button = ({
  look = 'outline',
  type = 'button',
  className = '',
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-4 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action disabled:opacity-60 ${looks[look]} ${className}`}
    {...props}
  />
);
