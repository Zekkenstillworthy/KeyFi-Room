"use client";

// We use '...props' to pass through any other HTML props
// like 'onClick', 'disabled', etc.
export default function Button({ children, variant = 'primary', ...props }) {
  // --- Define our button styles ---
  const baseStyle = "w-full p-3 font-semibold rounded-lg shadow-md transition";
  
let variantStyle = '';
  switch (variant) {
    case 'danger':
      variantStyle = "bg-red-600 text-white hover:bg-red-700";
      break;
    case 'secondary':
      // Secondary button will be our new 'gold' color
      variantStyle = "bg-brand-gold-500 text-white hover:bg-brand-gold-600";
      break;
    case 'primary':
    default:
      // Primary button is now the school 'maroon'
      variantStyle = "bg-brand-maroon-700 text-white hover:bg-brand-maroon-800";
      break;
  }

  // Combine the styles
  const className = `${baseStyle} ${variantStyle} ${props.className || ''}`;

  return (
    <button {...props} className={className}>
      {children}
    </button>
  );
}