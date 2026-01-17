export default function Select({ className = '', children, ...props }) {
  const style = `
    w-full px-4 py-3 mt-1 bg-white
    border-2 border-gray-300 rounded-xl 
    text-gray-900
    transition-all duration-300
    focus:outline-none focus:ring-2 focus:ring-brand-maroon-500 focus:border-brand-maroon-500
    hover:border-gray-400
    cursor-pointer
    ${className}
  `;
  return <select className={style} {...props}>{children}</select>;
}