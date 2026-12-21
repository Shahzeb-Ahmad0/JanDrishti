import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Database,
  RefreshCw,
  ArrowUpRight,
  FileCheck,
  Info,
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";
import { useContext } from "react";
import { CensusContext } from "../context/CensusContext";

function CensusTracker() {
  const { trackerData, monitorStatus } =
  useContext(CensusContext);

  const totalDatasets = trackerData.length;

  const availableDatasets = trackerData.filter(
    (item) => item.status === "Available"
  ).length;

  const awaitingDatasets = trackerData.filter(
    (item) => item.status === "Awaiting Release"
  ).length;

  const processingDatasets = trackerData.filter(
    (item) => item.status === "Processing"
  ).length;

  const publishedDatasets = trackerData.filter(
    (item) => item.status === "Published"
  ).length;

  const completionPercentage =
    totalDatasets > 0
      ? ((availableDatasets / totalDatasets) * 100).toFixed(1)
      : 0;

  // Status Styles
  const statusConfig = {
    "Awaiting Release": {
      icon: Clock,
      style: `bg-orange-50 text-orange-700
        border-orange-200 dark:bg-orange-950
        dark:text-orange-400 dark:border-orange-800`,
    },

    Published: {
      icon: FileCheck,
      style: `bg-blue-50 text-blue-700
        border-blue-200 dark:bg-blue-950
        dark:text-blue-400 dark:border-blue-800`,
    },

    Processing: {
      icon: RefreshCw,
      style: `bg-yellow-50 text-yellow-700
        border-yellow-200 dark:bg-yellow-950
        dark:text-yellow-400 dark:border-yellow-800`,
    },

    Available: {
      icon: CheckCircle2,
      style: `bg-emerald-50 text-emerald-700
        border-emerald-200 dark:bg-emerald-950
        dark:text-emerald-400 dark:border-emerald-800`,
    },
  };

  // Format Date
  function formatDate(value) {
    if (!value) return "N/A";

    return new Date(value).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="flex flex-col gap-6">

      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row
        sm:items-center sm:justify-between">

        <div>

          <h1 className="text-3xl font-bold tracking-tight
            text-gray-900 md:text-4xl dark:text-white">
            Census 2027 Tracker
          </h1>

          <p className="mt-2 text-sm text-gray-500
            dark:text-gray-400">
            Track the release and availability of Census 2027 datasets.
          </p>

        </div>

        {/* Official Website */}
        <a
          href="https://censusindia.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-fit items-center gap-2
          rounded-xl bg-[#075E59] px-5 py-3 text-sm
          font-medium text-white transition-colors
          hover:bg-teal-800"
        >
          Official Website
          <ArrowUpRight size={18} />
        </a>

      </div>

      {/* Tracker Banner */}
      <div className="relative overflow-hidden rounded-2xl
        bg-gradient-to-r from-[#064E49] to-[#00796B]
        p-6 text-white shadow-sm md:p-10">

        {/* Decorative Pattern */}
        <div className="pointer-events-none absolute
          -right-20 top-1/2 -translate-y-1/2 opacity-20">

          <svg
            width="350"
            height="350"
            viewBox="0 0 350 350"
            fill="none"
            aria-hidden="true"
          >
            {Array.from({ length: 36 }).map((_, index) => (
              <ellipse
                key={index}
                cx="175"
                cy="175"
                rx="160"
                ry="65"
                stroke="white"
                strokeWidth="1"
                transform={`rotate(${index * 5} 175 175)`}
              />
            ))}
          </svg>

        </div>

        {/* Banner Content */}
        <div className="relative z-10">

          <div className="mb-4 flex items-center gap-3">

            <CalendarDays size={26} />

            <span className="text-lg font-semibold">
              Census of India 2027
            </span>

          </div>

          <h2 className="text-2xl font-bold md:text-4xl">

            {availableDatasets === totalDatasets &&
            totalDatasets > 0
              ? "All Datasets Available"
              : availableDatasets > 0
              ? "Partial Results Available"
              : publishedDatasets + processingDatasets > 0
              ? "Dataset Updates in Progress"
              : "Awaiting Official Census Results"}

          </h2>

          <p className="mt-4 max-w-2xl text-sm
            leading-6 text-teal-50 md:text-base">
            New census statistics will appear on JanDrishti
            once official datasets are published, processed
            and verified.
          </p>

          {/* Availability Summary */}
          <div className="mt-8 flex flex-wrap gap-10">

            <div>
              <p className="text-sm text-teal-100">
                Datasets Available
              </p>

              <h3 className="mt-2 text-3xl font-bold">
                {availableDatasets} / {totalDatasets}
              </h3>
            </div>

            <div className="border-l border-white/30 pl-8">

              <p className="text-sm text-teal-100">
                Availability
              </p>

              <h3 className="mt-2 text-3xl font-bold">
                {completionPercentage}%
              </h3>

            </div>

          </div>

        </div>
      </div>

      {/* Statistical Cards */}
      <div className="grid grid-cols-1 gap-5
        sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          icon={Clock}
          title="Awaiting Release"
          value={awaitingDatasets}
          subtitle="Pending publication"
          valueColor="text-orange-500"
        />

        <StatCard
          icon={FileCheck}
          title="Published"
          value={publishedDatasets}
          subtitle="Awaiting processing"
          valueColor="text-blue-500"
        />

        <StatCard
          icon={RefreshCw}
          title="Processing"
          value={processingDatasets}
          subtitle="Under verification"
          valueColor="text-yellow-600"
        />

        <StatCard
          icon={CheckCircle2}
          title="Available"
          value={availableDatasets}
          subtitle="Ready to explore"
          valueColor="text-emerald-600 dark:text-emerald-400"
        />

      </div>

      {/* Dataset Table Heading */}
      <div className="flex flex-wrap items-center
        justify-between gap-3">

        <div className="flex items-center gap-3">

          <Database
            size={23}
            className="text-teal-700 dark:text-teal-400"
          />

          <h2 className="text-xl font-bold
            text-gray-900 dark:text-white">
            Dataset Release Status
          </h2>

        </div>

        <span className="text-sm text-gray-500
          dark:text-gray-400">
          {totalDatasets} categories
        </span>

      </div>

      {/* Dataset Table */}
      <div className="overflow-hidden rounded-2xl
        border border-gray-200 bg-white shadow-sm
        dark:border-gray-700 dark:bg-gray-800">

        <div className="overflow-x-auto">

          <table className="w-full whitespace-nowrap text-left">

            <thead className="bg-[#075E59] text-white">

              <tr>
                <th className="px-6 py-5 text-sm font-semibold">
                  S.No.
                </th>

                <th className="px-6 py-5 text-sm font-semibold">
                  Dataset
                </th>

                <th className="px-6 py-5 text-sm font-semibold">
                  Status
                </th>

                <th className="px-6 py-5 text-sm font-semibold">
                  Published Date
                </th>

                <th className="px-6 py-5 text-sm font-semibold">
                  Last Updated
                </th>

                <th className="px-6 py-5 text-sm font-semibold">
                  Source
                </th>
              </tr>

            </thead>

            <tbody className="divide-y divide-gray-200
              dark:divide-gray-700">

              {trackerData.map((item, index) => {
                const config = statusConfig[item.status];
                const Icon = config.icon;

                return (
                  <tr
                    key={item.id}
                    className="transition-colors
                    hover:bg-teal-50 dark:hover:bg-gray-700"
                  >

                    {/* Serial Number */}
                    <td className="px-6 py-5 text-sm
                      text-gray-500 dark:text-gray-400">
                      {String(index + 1).padStart(2, "0")}
                    </td>

                    {/* Dataset Name */}
                    <td className="px-6 py-5">

                      <h3 className="text-sm font-semibold
                        text-gray-900 dark:text-white">
                        {item.category}
                      </h3>

                      <p className="mt-1 text-xs
                        text-gray-500 dark:text-gray-400">
                        {item.description}
                      </p>

                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-5">

                      <span
                        className={`inline-flex items-center
                        gap-2 rounded-full border px-3 py-1.5
                        text-xs font-semibold ${config.style}`}
                      >

                        <Icon
                          size={15}
                          className={
                            item.status === "Processing"
                              ? "animate-spin"
                              : ""
                          }
                        />

                        {item.status}

                      </span>

                    </td>

                    {/* Published Date */}
                    <td className="px-6 py-5 text-sm
                      text-gray-600 dark:text-gray-300">
                      {formatDate(item.publishedDate)}
                    </td>

                    {/* Last Updated */}
                    <td className="px-6 py-5 text-sm
                      text-gray-600 dark:text-gray-300">
                      {formatDate(item.lastUpdated)}
                    </td>

                    {/* Official Source */}
                    <td className="px-6 py-5">

                      {item.sourceUrl ? (
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1
                          text-sm font-semibold text-teal-700
                          hover:underline dark:text-teal-400"
                        >
                          View Source
                          <ArrowUpRight size={16} />
                        </a>
                      ) : (
                        <span className="text-sm
                          text-gray-500 dark:text-gray-400">
                          N/A
                        </span>
                      )}

                    </td>

                  </tr>
                );
              })}

            </tbody>

          </table>

        </div>

      </div>

      {/* Information Note */}
      <div className="flex items-start gap-3 rounded-xl
        border border-teal-200 bg-teal-50 p-5
        dark:border-teal-800 dark:bg-teal-950">

        <Info
          size={20}
          className="mt-0.5 shrink-0 text-teal-700
          dark:text-teal-400"
        />

        <div className="space-y-2 text-sm leading-6
          text-teal-800 dark:text-teal-300">

          <h3 className="font-semibold">
            About Census Data Availability
          </h3>

          <p>
            Individual census datasets may be released
            at different times. Each category will be
            updated independently after verification.
          </p>

        <p>
          JanDrishti automatically checks the official Census
          catalogue every six hours by default and imports
          supported datasets after validation.
        </p>

        <p>
          Last checked:{" "}
          {monitorStatus?.lastChecked
            ? new Date(monitorStatus.lastChecked).toLocaleString("en-IN")
            : "Not checked yet"}
        </p>

        <p>
          Last successful check:{" "}
          {monitorStatus?.lastSuccessfulCheck
            ? new Date(monitorStatus.lastSuccessfulCheck).toLocaleString("en-IN")
            : "Not available yet"}
        </p>

        {monitorStatus?.message && (
          <p>
            Monitoring status: {monitorStatus.message}
          </p>
        )}

        </div>

      </div>

    </div>
  );
}

export default CensusTracker;