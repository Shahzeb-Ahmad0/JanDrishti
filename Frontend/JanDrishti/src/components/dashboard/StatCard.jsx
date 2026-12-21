function StatCard({ icon: Icon, title, value, subtitle, valueColor }) {
  return (
    <div className="flex flex-col justify-between gap-5
      rounded-2xl border border-gray-200 bg-white
      p-6 shadow-sm transition-all duration-300
      hover:-translate-y-1 hover:shadow-md
      dark:border-gray-700 dark:bg-gray-800">

      {/* Icon and Title */}
      <div className="flex items-center gap-3">

        <Icon
          size={24}
          strokeWidth={1.8}
          className="shrink-0 text-gray-800 dark:text-gray-200"
        />

        <h3 className="text-base font-semibold
          text-gray-800 dark:text-gray-100">
          {title}
        </h3>

      </div>

      {/* Statistical Value */}
      <div className="text-center">

        <h2 className={`text-3xl font-bold tracking-tight
          ${valueColor || "text-gray-900 dark:text-white"}`}>
          {value ?? "N/A"}
        </h2>

        {subtitle && (
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            {subtitle}
          </p>
        )}

      </div>

    </div>
  );
}

export default StatCard;