// /home/makima/Projects/keyfiroom-app/components/MetricCard.js

export default function MetricCard({ 
  title, 
  value, 
  icon: Icon, 
  // Custom class for the whole card (e.g., border color)
  className = "", 
  // Custom class for the value number itself (for size/color override)
  valueClass = "", 
  color = "text-brand-maroon-700", 
  bgColor = "bg-brand-maroon-50", 
  loading = false 
}) {
  
  // Determine the final class for the value, prioritizing valueClass if provided.
  const finalValueClass = valueClass || `text-3xl font-bold ${color}`;

  return (
    <div className={`bg-white/90 backdrop-blur-sm border border-gray-100 rounded-2xl p-6 shadow-modern hover:shadow-modern-lg transition-all duration-300 hover:-translate-y-1 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-2">{title}</p>
          {loading ? (
            // Larger loading placeholder to match the new size
            <div className="h-8 w-20 bg-gray-200 animate-pulse rounded"></div>
          ) : (
            // APPLYING THE ENHANCED CLASS FOR VISUAL IMPACT
            <p className={finalValueClass}>{value}</p>
          )}
        </div>
        <div className={`w-14 h-14 ${bgColor} rounded-xl flex items-center justify-center flex-shrink-0`}>
          {Icon && <Icon className={`w-7 h-7 ${color}`} />}
        </div>
      </div>
    </div>
  );
}