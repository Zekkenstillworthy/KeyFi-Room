export default function Card({ children, className = '', hover = false }) {
  const cardStyles = `
    w-full p-8 space-y-4 
    bg-white/90 backdrop-blur-sm 
    shadow-modern rounded-2xl 
    border border-gray-100
    transition-all duration-300
    ${hover ? 'hover:-translate-y-1 hover:shadow-2xl hover:border-brand-maroon-200' : ''}
    ${className}
  `;

  return (
    <div className={cardStyles}>
      {children}
    </div>
  );
}