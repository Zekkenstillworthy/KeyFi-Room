"use client";

export default function Button({ children, variant = 'primary', size = 'md', fullWidth = true, className = '', ...props }) {
  const baseStyle = "font-semibold rounded-xl transition-all duration-300 ease-in-out transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 inline-flex items-center justify-center gap-2";
  const widthStyle = fullWidth ? "w-full" : "w-auto";
  
  const sizeStyles = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg"
  };
  
  let variantStyle = '';
  switch (variant) {
    case 'danger':
      variantStyle = "bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800 shadow-lg hover:shadow-xl focus:ring-red-500";
      break;
    case 'secondary':
      variantStyle = "bg-gradient-to-r from-brand-gold-500 to-brand-gold-600 text-white hover:from-brand-gold-600 hover:to-brand-gold-700 shadow-lg hover:shadow-xl focus:ring-brand-gold-500";
      break;
    case 'outline':
      variantStyle = "bg-transparent border-2 border-brand-maroon-700 text-brand-maroon-700 hover:bg-brand-maroon-700 hover:text-white focus:ring-brand-maroon-500";
      break;
    case 'ghost':
      variantStyle = "bg-transparent text-brand-maroon-700 hover:bg-brand-maroon-50 focus:ring-brand-maroon-500";
      break;
    case 'primary':
    default:
      variantStyle = "bg-gradient-to-r from-brand-maroon-700 to-brand-maroon-800 text-white hover:from-brand-maroon-800 hover:to-brand-maroon-900 shadow-lg hover:shadow-xl focus:ring-brand-maroon-500";
      break;
  }

  const composedClassName = `${widthStyle} ${baseStyle} ${sizeStyles[size]} ${variantStyle} ${className}`.trim();

  return (
    <button {...props} className={composedClassName}>
      {children}
    </button>
  );
}