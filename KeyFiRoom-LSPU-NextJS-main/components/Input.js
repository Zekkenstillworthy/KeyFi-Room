export default function Input({ className = '', error = false, ...props }) {
  const style = `
    w-full px-4 py-3 mt-1 bg-white
    border-2 rounded-xl 
    text-gray-900 placeholder:text-gray-400
    transition-all duration-300
    focus:outline-none focus:ring-2 focus:ring-brand-maroon-500 focus:border-brand-maroon-500
    disabled:bg-gray-50 disabled:cursor-not-allowed
    hover:border-gray-400
    ${error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}
    ${className}
  `;
  return <input className={style} {...props} />;
}