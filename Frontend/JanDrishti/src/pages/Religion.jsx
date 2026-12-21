import DistrictSelector from "../components/dashboard/DistrictSelector";
import RegionSelector from "../components/dashboard/RegionSelector";
import { useContext, useState } from "react";

import {
  Users,
  BookOpen,
  Search,
  RotateCcw,
  Database,
  MapPin,
} from "lucide-react";

import { CensusContext } from "../context/CensusContext";

import StatCard from "../components/dashboard/StatCard";
import DataTable from "../components/common/DataTable";


function Religion() {
  const {
    year,
    selectedRegion,
    selectedDistrict,
    changeRegion,
    districtsData,
    religionData,
    overviewData,
    statesData,
  } = useContext(CensusContext);

  const [religionSearch, setReligionSearch] = useState("");

  const district = districtsData[year]?.[selectedRegion]?.find(
    (item) => item.name === selectedDistrict
  );
  const data = selectedDistrict
    ? district?.religions ?? []
    : religionData[year]?.[selectedRegion] ?? [];

  const selectedState = statesData[year]?.find(
    (state) => state.name === selectedRegion
  );

  const totalPopulation = selectedDistrict
    ? district?.population
    : selectedRegion === "All India"
      ? overviewData[year]?.["All India"]?.population
      : selectedState?.population;

  // Filter Religion Data
  const filteredData = data.filter((religion) =>
    religion.name
      .toLowerCase()
      .includes(religionSearch.trim().toLowerCase())
  );

  // Format Numbers
  function formatNumber(value) {
    return value != null
      ? value.toLocaleString("en-IN")
      : "N/A";
  }

  // Clear Filters
  function clearFilters() {
    setReligionSearch("");
    changeRegion("All India");
  }

  // Table Columns
  const columns = [
    {
      key: "name",
      label: "Religion",
      render: (value) => (
        <span className="font-semibold text-gray-800
          dark:text-gray-200">
          {value}
        </span>
      ),
    },
    {
      key: "population",
      label: "Total Population",
      render: (value) => (
        <span className="font-medium">
          {formatNumber(value)}
        </span>
      ),
    },
    {
      key: "male",
      label: "Male Population",
      render: (value) => formatNumber(value),
    },
    {
      key: "female",
      label: "Female Population",
      render: (value) => formatNumber(value),
    },
    {
      key: "percentage",
      label: "Population Share",
      render: (value) => (
        <span className="font-semibold text-teal-700
          dark:text-teal-400">
          {value != null ? `${value.toFixed(2)}%` : "N/A"}
        </span>
      ),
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
              Religion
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
            Explore religion-wise population and demographic distribution.
          </p>

        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <RegionSelector onRegionChange={() => setReligionSearch("")} />
          <DistrictSelector onChange={() => setReligionSearch("")} />
        </div>
      </div>

      {/* Data Availability */}
      {data.length === 0 ? (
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
              ? "Religion-wise statistics will appear once official datasets are published and verified."
              : `Religion-wise statistics for ${selectedDistrict || selectedRegion} are currently unavailable for Census ${year}.`}

          </p>

        </div>
      ) : (
        <>
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 gap-5
            sm:grid-cols-2 lg:grid-cols-3">

            <StatCard
              icon={Users}
              title="Total Population"
              value={formatNumber(totalPopulation)}
              subtitle={`Census ${year}`}
            />

            <StatCard
              icon={BookOpen}
              title="Religion Categories"
              value={data.length}
              subtitle="Listed census categories"
            />

            <StatCard
              icon={MapPin}
              title="Selected Region"
              value={selectedDistrict || selectedRegion}
              subtitle="Geographical coverage"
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
                placeholder="Search religion..."
                value={religionSearch}
                onChange={(e) => setReligionSearch(e.target.value)}
                aria-label="Search religion"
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
              Religion-wise Population
            </h2>

            <span className="text-sm text-gray-500
              dark:text-gray-400">
              {filteredData.length} results found
            </span>

          </div>

          {/* Religion Table */}
          <DataTable
            key={`${year}-${selectedRegion}-${selectedDistrict}-${religionSearch}`}
            columns={columns}
            data={filteredData}
            rowsPerPage={10}
          />

        </>
      )}

    </div>
  );
}

export default Religion;