import React from 'react';

export default function StatCard({
  title,
  value,
  icon,
  loading = false,
}) {
  return (
    <div className="flex items-center justify-between border border-gray-200 bg-white px-4 py-4">

      {/* Left section */}
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
          {title}
        </p>

        {loading ? (
          <div className="mt-1 h-6 w-12 bg-gray-200 animate-pulse rounded-sm" />
        ) : (
          <p className="mt-1 text-2xl font-semibold text-gray-900">
            {value}
          </p>
        )}
      </div>

      {/* Optional icon */}
      {icon && (
        <div className="text-xl text-gray-400">
          {icon}
        </div>
      )}
    </div>
  );
}