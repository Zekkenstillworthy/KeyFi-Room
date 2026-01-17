export default function Label({ children, required = false, ...props }) {
  return (
    <label className="block text-sm font-semibold text-gray-800 mb-1" {...props}>
      {children}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
  );
}