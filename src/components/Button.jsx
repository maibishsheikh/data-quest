import React from 'react';

/**
 * Shared button component.
 * variant: 'primary' | 'green' | 'outline'
 * size: 'sm' | 'md' | 'lg'
 */
const Button = React.forwardRef(function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}, ref) {
  const variantClass = {
    primary: 'btn-primary',
    green: 'btn-green',
    outline: 'btn-outline',
  }[variant] || 'btn-primary';

  const sizeClass = { sm: 'btn-sm', lg: 'btn-lg', md: '' }[size] || '';

  return (
    <button ref={ref} className={`btn ${variantClass} ${sizeClass} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
});

export default Button;
