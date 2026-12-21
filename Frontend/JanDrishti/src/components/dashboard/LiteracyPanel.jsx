import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

function LiteracyPanel({ overall, male, female }) {
  return (
    <div className="flex flex-col rounded-2xl border
      border-gray-200 bg-white p-6 shadow-sm
      dark:border-gray-700 dark:bg-gray-800">

      {/* Heading */}
      <h2 className="border-b border-gray-200 pb-4
        text-xl font-bold text-gray-900
        dark:border-gray-700 dark:text-white">
        Literacy
      </h2>

      {/* Literacy Statistics */}
      <div className="flex-1 divide-y divide-gray-200
        dark:divide-gray-700">

        <div className="flex items-center justify-between py-4">
          <span className="font-medium text-gray-700 dark:text-gray-300">
            Overall
          </span>

          <span className="font-bold text-gray-900 dark:text-white">
            {overall != null ? `${overall}%` : "N/A"}
          </span>
        </div>

        <div className="flex items-center justify-between py-4">
          <span className="font-medium text-gray-700 dark:text-gray-300">
            Male
          </span>

          <span className="font-bold text-gray-900 dark:text-white">
            {male != null ? `${male}%` : "N/A"}
          </span>
        </div>

        <div className="flex items-center justify-between py-4">
          <span className="font-medium text-gray-700 dark:text-gray-300">
            Female
          </span>

          <span className="font-bold text-gray-900 dark:text-white">
            {female != null ? `${female}%` : "N/A"}
          </span>
        </div>

      </div>

      {/* View All */}
      <Link
        to="/education"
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

export default LiteracyPanel;