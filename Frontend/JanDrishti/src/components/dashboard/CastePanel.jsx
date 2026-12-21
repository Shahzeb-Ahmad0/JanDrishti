import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

function CastePanel({ castes = [] }) {
  return (
    <div className="flex flex-col rounded-2xl border
      border-gray-200 bg-white p-6 shadow-sm
      dark:border-gray-700 dark:bg-gray-800">

      {/* Heading */}
      <h2 className="border-b border-gray-200 pb-4
        text-xl font-bold text-gray-900
        dark:border-gray-700 dark:text-white">
        Caste
      </h2>

      {/* Caste Statistics */}
      <div className="flex-1 divide-y divide-gray-200
        dark:divide-gray-700">

        {castes.length > 0 ? (
          castes.map((caste) => (
            <div
              key={caste.name}
              className="flex items-center justify-between gap-2 py-4"
            >

              <span className="font-medium text-gray-700
                dark:text-gray-300">
                {caste.name}
              </span>

              <span className="font-bold text-gray-900
                dark:text-white">
                {caste.percentage != null
                  ? `${caste.percentage}%`
                  : "N/A"}
              </span>

            </div>
          ))
        ) : (
          <p className="py-6 text-center text-sm
            text-gray-500 dark:text-gray-400">
            Data not available
          </p>
        )}

      </div>

      {/* View All */}
      <Link
        to="/caste"
        className="mt-3 flex w-fit items-center gap-2
        text-sm font-semibold text-teal-700
        transition-colors hover:text-teal-900
        dark:text-teal-400 dark:hover:text-teal-300"
      >
        View All
        <ArrowRight size={17} />
      </Link>

    </div>
  );
}

export default CastePanel;