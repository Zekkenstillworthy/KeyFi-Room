export default function Card({ children, className = '' }) {
  // Restore p-8 and add space-y-4 for a better, more "airy" feel
  const cardStyles = `w-full p-8 space-y-4 bg-white shadow-xl rounded-2xl ${className}`;

  return (
    <div className={cardStyles}>
      {children}
    </div>
  );
}