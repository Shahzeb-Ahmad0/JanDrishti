import { useState, useMemo } from "react";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

function DataTable({ columns = [], data = [], rowsPerPage = 10 }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");

  // Handle Sorting
  function handleSort(key) {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }

    setCurrentPage(1);
  }

  // Sort Data
  const sortedData = useMemo(() => {
    if (!sortKey) return data;

    return [...data].sort((a, b) => {
      const first = a[sortKey];
      const second = b[sortKey];

      if (first == null && second == null) return 0;
      if (first == null) return 1;
      if (second == null) return -1;

      if (typeof first === "string") {
        return sortOrder === "asc"
          ? first.localeCompare(second)
          : second.localeCompare(first);
      }

      return sortOrder === "asc"
        ? first - second
        : second - first;
    });
  }, [data, sortKey, sortOrder]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(sortedData.length / rowsPerPage)
  );

  const activePage = Math.min(currentPage, totalPages);

  const startIndex = (activePage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;

  const paginatedData = sortedData.slice(startIndex, endIndex);

  return (
    <div className="overflow-hidden rounded-2xl border
      border-gray-200 bg-white shadow-sm
      dark:border-gray-700 dark:bg-gray-800">

      {/* Table */}
      <div className="overflow-x-auto">

        <table className="w-full whitespace-nowrap text-left">

          {/* Table Header */}
          <thead className="border-b border-gray-200
            bg-gray-50 dark:border-gray-700 dark:bg-gray-900">

            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-6 py-4 text-sm font-semibold
                  text-gray-700 dark:text-gray-200"
                >
                  <button
                    type="button"
                    onClick={() => handleSort(column.key)}
                    className="flex cursor-pointer items-center
                    gap-2 transition-colors hover:text-teal-600"
                  >
                    {column.label}

                    {sortKey === column.key ? (
                      sortOrder === "asc" ? (
                        <ArrowUp size={16} />
                      ) : (
                        <ArrowDown size={16} />
                      )
                    ) : (
                      <ArrowUpDown
                        size={16}
                        className="text-gray-400"
                      />
                    )}
                  </button>
                </th>
              ))}
            </tr>

          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-gray-200
            dark:divide-gray-700">

            {paginatedData.length > 0 ? (
              paginatedData.map((row, index) => (
                <tr
                  key={row.id ?? row.name ?? index}
                  className="transition-colors hover:bg-teal-50
                  dark:hover:bg-gray-700"
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className="px-6 py-4 text-sm
                      text-gray-700 dark:text-gray-300"
                    >
                      {column.render
                        ? column.render(row[column.key], row)
                        : row[column.key] ?? "N/A"}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-16 text-center
                  text-gray-500 dark:text-gray-400"
                >
                  No data available
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

      {/* Pagination */}
      {sortedData.length > 0 && (
        <div className="flex flex-col items-center
          justify-between gap-4 border-t border-gray-200
          px-6 py-4 sm:flex-row dark:border-gray-700">

          {/* Records Count */}
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing {startIndex + 1} to{" "}
            {Math.min(endIndex, sortedData.length)} of{" "}
            {sortedData.length} results
          </p>

          {/* Pagination Buttons */}
          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={() => setCurrentPage(activePage - 1)}
              disabled={activePage === 1}
              aria-label="Previous page"
              className="rounded-lg border border-gray-300
              p-2 text-gray-700 transition-colors
              hover:bg-gray-100 disabled:cursor-not-allowed
              disabled:opacity-40 dark:border-gray-600
              dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-sm font-medium
              text-gray-700 dark:text-gray-200">
              Page {activePage} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage(activePage + 1)}
              disabled={activePage === totalPages}
              aria-label="Next page"
              className="rounded-lg border border-gray-300
              p-2 text-gray-700 transition-colors
              hover:bg-gray-100 disabled:cursor-not-allowed
              disabled:opacity-40 dark:border-gray-600
              dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <ChevronRight size={18} />
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default DataTable;