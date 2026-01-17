// components/Input.js
export default function Input({ className = '', ...props }) {
  const style = `
    w-full p-3 mt-1 bg-white
    border-2 border-gray-300 rounded-lg 
    text-gray-900
    focus:outline-none focus:ring-2 focus:ring-brand-maroon focus:border-transparent
    disabled:bg-gray-100
    ${className}
  `;
  return <input className={style} {...props} />;
}