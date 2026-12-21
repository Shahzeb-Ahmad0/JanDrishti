import { useContext } from "react";
import { Search, ChevronDown, RotateCcw, Clock } from "lucide-react";
import { Link } from "react-router-dom";

import { CensusContext } from "../context/CensusContext";
import DataTable from "../components/common/DataTable";

function StatesDistricts() {
  const {
    year,
    selectedRegion,
    changeRegion,
    search,
    setSearch,
    statesData,
    regions,
  } = useContext(CensusContext);

  const data = statesData[year] || [];

  const availableRegions = ["All India", ...(regions[year] || [])];

  // Format Numbers
  function formatNumber(value) {
    return value != null
      ? value.toLocaleString("en-IN")
      : "N/A";
  }

  // Filter Data
  const filteredData = data.filter((state) => {
    const matchesSearch = state.name
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesRegion =
      selectedRegion === "All India" ||
      state.name === selectedRegion;

    return matchesSearch && matchesRegion;
  });

  // Reset Filters
  function clearFilters() {
    setSearch("");
    changeRegion("All India");
  }

  // Table Columns
  const columns = [
    {
      key: "name",
      label: "State / UT",
      render: (value) => (
        <Link
          to={`/states/${encodeURIComponent(value)}`}
          className="font-semibold text-teal-700
          hover:underline dark:text-teal-400"
        >
          {value}
        </Link>
      ),
    },
    {
      key: "population",
      label: "Population",
      render: (value) => formatNumber(value),
    },
    {
      key: "male",
      label: "Male",
      render: (value) => formatNumber(value),
    },
    {
      key: "female",
      label: "Female",
      render: (value) => formatNumber(value),
    },
    {
      key: "literacy",
      label: "Literacy",
      render: (value) => (
        value != null ? `${value}%` : "N/A"
      ),
    },
    {
      key: "sexRatio",
      label: "Sex Ratio",
    },
    {
      key: "populationDensity",
      label: "Density",
      render: (value) => (
        value != null ? `${formatNumber(value)}/km²` : "N/A"
      ),
    },
    {
      key: "populationGrowth",
      label: "Growth",
      render: (value) => (
        value != null ? (
          <span
            className={`font-semibold ${
              value >= 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-red-500"
            }`}
          >
            {value > 0 ? "+" : ""}{value}%
          </span>
        ) : (
          "N/A"
        )
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">

      {/* Page Heading */}
      <div>

        <div className="flex flex-wrap items-center gap-3">

          <h1 className="text-3xl font-bold tracking-tight
            text-gray-900 md:text-4xl dark:text-white">
            States & Districts
          </h1>

          <span className="rounded-md border border-teal-300
            bg-teal-50 px-3 py-1 text-xs font-semibold
            text-teal-700 dark:border-teal-700
            dark:bg-teal-950 dark:text-teal-400">
            Census {year}
          </span>

        </div>

        <p className="mt-2 text-sm text-gray-500
          dark:text-gray-400">
          Explore census statistics across India's states
          and union territories.
        </p>

      </div>

      {year === "2027" && data.length === 0 ? (
        <div className="flex flex-col items-center
          justify-center rounded-2xl border border-gray-200
          bg-white px-6 py-24 text-center shadow-sm
          dark:border-gray-700 dark:bg-gray-800">

          <div className="mb-5 rounded-full bg-teal-50
            p-5 dark:bg-teal-950">
            <Clock
              size={45}
              className="text-teal-700 dark:text-teal-400"
            />
          </div>

          <h2 className="text-2xl font-bold
            text-gray-900 dark:text-white">
            Awaiting Official Census Results
          </h2>

          <p className="mt-3 max-w-md text-sm
            text-gray-500 dark:text-gray-400">
            State and district statistics will appear here
            once official datasets are published and verified.
          </p>

        </div>
      ) : (
        <>
          {/* Filter Section */}
          <div className="flex flex-col gap-4 rounded-2xl
            border border-gray-200 bg-white p-5 shadow-sm
            lg:flex-row lg:items-center
            dark:border-gray-700 dark:bg-gray-800">

            {/* Search */}
            <div className="relative flex-1">

              <Search
                size={19}
                className="absolute left-4 top-1/2
                -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search states or union territories"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search states"
                className="w-full rounded-xl border
                border-gray-300 bg-gray-50 py-3 pl-12
                pr-4 text-sm text-gray-800 outline-none
                focus:border-teal-600 focus:ring-2
                focus:ring-teal-100 dark:border-gray-600
                dark:bg-gray-900 dark:text-white
                dark:focus:ring-teal-900"
              />

            </div>

            {/* State Dropdown */}
            <div className="relative w-full lg:w-64">

              <select
                value={selectedRegion}
                onChange={(e) => changeRegion(e.target.value)}
                aria-label="Select state"
                className="w-full cursor-pointer appearance-none
                rounded-xl border border-gray-300 bg-white
                py-3 pl-4 pr-10 text-sm font-medium
                text-gray-800 outline-none focus:border-teal-600
                dark:border-gray-600 dark:bg-gray-800
                dark:text-white"
              >
                {availableRegions.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={18}
                className="pointer-events-none absolute
                right-3 top-1/2 -translate-y-1/2
                text-gray-500 dark:text-gray-300"
              />

            </div>

            {/* Clear Filters */}
            <button
              onClick={clearFilters}
              className="flex cursor-pointer items-center
              justify-center gap-2 rounded-xl bg-[#075E59]
              px-5 py-3 text-sm font-medium text-white
              transition-colors hover:bg-teal-800"
            >
              <RotateCcw size={17} />
              Clear Filters
            </button>

          </div>

          {/* Table Heading */}
          <div className="flex flex-wrap items-center
            justify-between gap-3">

            <h2 className="text-xl font-bold
              text-gray-900 dark:text-white">
              States & Union Territories
            </h2>

            <span className="text-sm text-gray-500
              dark:text-gray-400">
              {filteredData.length} results found
            </span>

          </div>

          {/* Data Table */}
          <DataTable
            key={`${year}-${selectedRegion}-${search}`}
            columns={columns}
            data={filteredData}
            rowsPerPage={10}
          />

        </>
      )}

    </div>
  );
}

export default StatesDistricts;