import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

function ReligionPanel({ religions = [] }) {
  return (
    <div className="flex flex-col rounded-2xl border
      border-gray-200 bg-white p-6 shadow-sm
      dark:border-gray-700 dark:bg-gray-800">

      {/* Heading */}
      <h2 className="border-b border-gray-200 pb-4
        text-xl font-bold text-gray-900
        dark:border-gray-700 dark:text-white">
        Religion
      </h2>

      {/* Religion Statistics */}
      <div className="flex-1 divide-y divide-gray-200
        dark:divide-gray-700">

        {religions.length > 0 ? (
          religions.slice(0, 3).map((religion) => (
            <div
              key={religion.name}
              className="flex items-center justify-between gap-2 py-4"
            >

              <span className="font-medium text-gray-700
                dark:text-gray-300">
                {religion.name}
              </span>

              <div className="flex items-center gap-5">

                <span className="text-sm font-medium
                  text-gray-600 dark:text-gray-300">
                  {religion.population != null
                    ? `${(religion.population / 10000000).toFixed(2)} Cr`
                    : "N/A"}
                </span>

                <span className="min-w-14 text-right font-bold
                  text-gray-900 dark:text-white">
                  {religion.percentage != null
                    ? `${religion.percentage}%`
                    : "N/A"}
                </span>

              </div>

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
        to="/religion"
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

export default ReligionPanel;