import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../lib/format';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
  loading?: boolean;
}

export function Button({ variant = 'primary', size = 'md', loading, disabled, className, children, ...rest }: Props) {
  return (
    <button className={cx('btn', `btn--${variant}`, `btn--${size}`, className)} disabled={disabled || loading} {...rest}>
      {loading && <span className="spinner spinner--inline" aria-hidden />}
      {children}
    </button>
  );
}
