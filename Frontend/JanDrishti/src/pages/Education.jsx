import DistrictSelector from "../components/dashboard/DistrictSelector";
import RegionSelector from "../components/dashboard/RegionSelector";
import { useContext, useState } from "react";

import {
  GraduationCap,
  Mars,
  Venus,
  Search,
  RotateCcw,
  Database,
} from "lucide-react";

import { CensusContext } from "../context/CensusContext";

import StatCard from "../components/dashboard/StatCard";
import DataTable from "../components/common/DataTable";


function Education() {
  const {
    year,
    selectedRegion,
    selectedDistrict,
    changeRegion,
    educationData,
  } = useContext(CensusContext);

  const [educationSearch, setEducationSearch] = useState("");

  const data = educationData[year];

  const isNational = selectedRegion === "All India";

  const regionalData = isNational
    ? data?.["All India"]
    : data?.states?.find(
        (state) => state.name === selectedRegion
      );

  const rows = isNational
    ? data?.states ?? []
    : data?.districts?.[selectedRegion] ?? [];

  const tableData = selectedDistrict
    ? rows.filter((item) => item.name === selectedDistrict)
    : rows;
  const selectedData = selectedDistrict ? tableData[0] : regionalData;

  // Filter Education Data
  const filteredData = tableData.filter((item) => {
    const query = educationSearch.trim().toLowerCase();

    return (
      item.name.toLowerCase().includes(query) ||
      item.currentName?.toLowerCase().includes(query)
    );
  });

  // Format Percentage
  function formatPercentage(value) {
    return value != null ? `${value.toFixed(2)}%` : "N/A";
  }

  // Clear Filters
  function clearFilters() {
    setEducationSearch("");
    changeRegion("All India");
  }

  // Table Columns
  const columns = [
    {
      key: "name",
      label: isNational ? "State / UT" : "District",
      render: (value, row) => (
        <span className="font-semibold text-gray-800
          dark:text-gray-200">

          {value}

          {row.currentName && (
            <span className="ml-1 text-xs font-normal
              text-gray-500 dark:text-gray-400">
              ({row.currentName})
            </span>
          )}

        </span>
      ),
    },
    {
      key: "overall",
      label: "Overall Literacy",
      render: (value) => (
        <span className="font-semibold text-teal-700
          dark:text-teal-400">
          {formatPercentage(value)}
        </span>
      ),
    },
    {
      key: "male",
      label: "Male Literacy",
      render: (value) => formatPercentage(value),
    },
    {
      key: "female",
      label: "Female Literacy",
      render: (value) => formatPercentage(value),
    },
  ];

  return (
    <div className="flex flex-col gap-6">

      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row
        sm:items-center sm:justify-between">

        <div>

          <div className="flex flex-wrap items-center gap-3">

            <h1 className="text-3xl font-bold tracking-tight
              text-gray-900 md:text-4xl dark:text-white">
              Education & Literacy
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
            Explore overall, male and female literacy rates
            across India.
          </p>

        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <RegionSelector onRegionChange={() => setEducationSearch("")} />
          <DistrictSelector onChange={() => setEducationSearch("")} />
        </div>
      </div>

      {/* Data Availability */}
      {selectedData?.overall == null &&
          selectedData?.male == null &&
          selectedData?.female == null &&
          !tableData.some(
            (item) =>
              item.overall != null ||
              item.male != null ||
              item.female != null
          ) ? (
        <div className="flex flex-col items-center
          justify-center rounded-2xl border border-gray-200
          bg-white px-6 py-24 text-center shadow-sm
          dark:border-gray-700 dark:bg-gray-800">

          <div className="mb-5 rounded-full bg-teal-50
            p-5 dark:bg-teal-950">

            <Database
              size={45}
              className="text-teal-700 dark:text-teal-400"
            />

          </div>

          <h2 className="text-2xl font-bold
            text-gray-900 dark:text-white">

            {year === "2027"
              ? "Awaiting Official Census Results"
              : "Data Not Available"}

          </h2>

          <p className="mt-3 max-w-md text-sm leading-6
            text-gray-500 dark:text-gray-400">

            {year === "2027"
              ? "Literacy statistics will appear once official datasets are published and verified."
              : `Literacy statistics for ${selectedDistrict || selectedRegion} are currently unavailable for Census ${year}.`}

          </p>

        </div>
      ) : (
        <>
          {/* Statistical Cards */}
          <div className="grid grid-cols-1 gap-5
            sm:grid-cols-2 lg:grid-cols-3">

            <StatCard
              icon={GraduationCap}
              title="Overall Literacy Rate"
              value={formatPercentage(selectedData?.overall)}
              subtitle={selectedDistrict || selectedRegion}
              valueColor="text-teal-700 dark:text-teal-400"
            />

            <StatCard
              icon={Mars}
              title="Male Literacy Rate"
              value={formatPercentage(selectedData?.male)}
              subtitle={selectedDistrict || selectedRegion}
            />

            <StatCard
              icon={Venus}
              title="Female Literacy Rate"
              value={formatPercentage(selectedData?.female)}
              subtitle={selectedDistrict || selectedRegion}
            />

          </div>

          {/* Search and Filter */}
          <div className="flex flex-col gap-4 rounded-2xl
            border border-gray-200 bg-white p-5 shadow-sm
            sm:flex-row sm:items-center sm:justify-between
            dark:border-gray-700 dark:bg-gray-800">

            <div className="relative w-full sm:max-w-md">

              <Search
                size={19}
                className="absolute left-4 top-1/2
                -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder={
                  isNational
                    ? "Search states or union territories..."
                    : "Search districts..."
                }
                value={educationSearch}
                onChange={(e) =>
                  setEducationSearch(e.target.value)
                }
                aria-label="Search regions"
                className="w-full rounded-xl border
                border-gray-300 bg-gray-50 py-3 pl-12
                pr-4 text-sm text-gray-800 outline-none
                focus:border-teal-600 focus:ring-2
                focus:ring-teal-100 dark:border-gray-600
                dark:bg-gray-900 dark:text-white
                dark:focus:ring-teal-900"
              />

            </div>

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

              {isNational
                ? "State-wise Literacy Rates"
                : `District-wise Literacy Rates of ${selectedRegion}`}

            </h2>

            <span className="text-sm text-gray-500
              dark:text-gray-400">
              {filteredData.length} results found
            </span>

          </div>

          {/* Education Table */}
          <DataTable
            key={`${year}-${selectedRegion}-${selectedDistrict}-${educationSearch}`}
            columns={columns}
            data={filteredData}
            rowsPerPage={10}
          />

        </>
      )}

    </div>
  );
}

export default Education;