import { useContext } from "react";

import {
  History,
  Users,
  GraduationCap,
  TrendingUp,
  ChevronDown,
  RotateCcw,
  Info,
} from "lucide-react";

import { CensusContext } from "../context/CensusContext";

import StatCard from "../components/dashboard/StatCard";
import DataTable from "../components/common/DataTable";


function HistoricalCensus() {
  const {
    year,
    censusYears,
    selectedRegion,
    changeRegion,
    selectedDistrict,
    setSelectedDistrict,
    overviewData,
    statesData,
    districtsData,
    districtsForRegion,
    regions,
  } = useContext(CensusContext);

  const availableRegions = [
    "All India",
    ...new Set(Object.values(regions).flat().sort()),
  ];

  const availableDistricts =
    districtsForRegion(selectedRegion);

  // Get Historical Data
  function getHistoricalData(censusYear) {
    let data;

    if (selectedRegion === "All India") {
      data = overviewData[censusYear]?.["All India"];
    } else if (selectedDistrict) {
      data = districtsData[censusYear]?.[selectedRegion]?.find(
        (district) => district.name === selectedDistrict
      );
    } else {
      data = statesData[censusYear]?.find(
        (state) => state.name === selectedRegion
      );
    }

    return {
      id: censusYear,
      year: censusYear,
      population: data?.population ?? null,
      male: data?.male ?? null,
      female: data?.female ?? null,

      literacy:
        selectedRegion === "All India"
          ? data?.literacy?.overall ?? null
          : data?.literacy ?? null,

      sexRatio: data?.sexRatio ?? null,
      populationDensity: data?.populationDensity ?? null,
      populationGrowth: data?.populationGrowth ?? null,
      ruralPercentage: data?.ruralPercentage ?? null,
      urbanPercentage: data?.urbanPercentage ?? null,
    };
  }

  const historicalData = censusYears.map((censusYear) =>
    getHistoricalData(censusYear)
  );

  const selectedData = historicalData.find(
    (item) => item.year === year
  );

  // Format Numbers
  function formatNumber(value) {
    return value != null
      ? value.toLocaleString("en-IN")
      : "N/A";
  }

  // Format Percentage
  function formatPercentage(value) {
    return value != null
      ? `${value.toFixed(2)}%`
      : "N/A";
  }

  // Format Growth
  function formatGrowth(value) {
    if (value == null) return "N/A";

    return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
  }

  // Clear Filters
  function clearFilters() {
    changeRegion("All India");
  }

  // Table Columns
  const columns = [
    {
      key: "year",
      label: "Census Year",
      render: (value) => (
        <span
          className={`rounded-lg px-3 py-1.5 font-semibold
            ${
              value === year
                ? "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300"
                : "text-gray-800 dark:text-gray-200"
            }`}
        >
          {value}
        </span>
      ),
    },
    {
      key: "population",
      label: "Total Population",
      render: (value) => (
        <span className="font-semibold">
          {formatNumber(value)}
        </span>
      ),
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
      render: (value) => formatPercentage(value),
    },
    {
      key: "sexRatio",
      label: "Sex Ratio",
      render: (value) => formatNumber(value),
    },
    {
      key: "populationDensity",
      label: "Density",
      render: (value) =>
        value != null ? `${formatNumber(value)}/km²` : "N/A",
    },
    {
      key: "populationGrowth",
      label: "Growth",
      render: (value) => (
        <span
          className={`font-semibold ${
            value == null
              ? "text-gray-500"
              : value >= 0
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-red-500"
          }`}
        >
          {formatGrowth(value)}
        </span>
      ),
    },
    {
      key: "ruralPercentage",
      label: "Rural",
      render: (value) => formatPercentage(value),
    },
    {
      key: "urbanPercentage",
      label: "Urban",
      render: (value) => formatPercentage(value),
    },
  ];

  const selectStyle = `w-full cursor-pointer appearance-none
    rounded-xl border border-gray-300 bg-white
    py-3 pl-4 pr-10 text-sm font-medium
    text-gray-800 outline-none transition-all
    focus:border-teal-600 focus:ring-2
    focus:ring-teal-100 dark:border-gray-600
    dark:bg-gray-800 dark:text-white
    dark:focus:ring-teal-900
    disabled:cursor-not-allowed disabled:opacity-50`;

  const iconStyle = `pointer-events-none absolute right-4
    top-1/2 -translate-y-1/2 text-gray-500
    dark:text-gray-300`;

  return (
    <div className="flex flex-col gap-6">

      {/* Page Heading */}
      <div className="flex items-center gap-4">

        <div className="rounded-xl bg-teal-100
          p-3 dark:bg-teal-950">

          <History
            size={30}
            className="text-teal-700 dark:text-teal-400"
          />

        </div>

        <div>

          <h1 className="text-3xl font-bold tracking-tight
            text-gray-900 md:text-4xl dark:text-white">
            Historical Census
          </h1>

          <p className="mt-2 text-sm text-gray-500
            dark:text-gray-400">
            Explore India's demographic changes across census years.
          </p>

        </div>

      </div>

      {/* Filter Section */}
      <div className="flex flex-col gap-5 rounded-2xl
        border border-gray-200 bg-white p-6 shadow-sm
        lg:flex-row lg:items-end
        dark:border-gray-700 dark:bg-gray-800">

        {/* State Selection */}
        <div className="flex-1">

          <label
            htmlFor="historical-state"
            className="mb-2 block text-sm font-semibold
            text-gray-700 dark:text-gray-300"
          >
            State / Union Territory
          </label>

          <div className="relative">

            <select
              id="historical-state"
              value={selectedRegion}
              onChange={(e) => changeRegion(e.target.value)}
              className={selectStyle}
            >
              {availableRegions.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>

            <ChevronDown size={18} className={iconStyle} />

          </div>

        </div>

        {/* District Selection */}
        <div className="flex-1">

          <label
            htmlFor="historical-district"
            className="mb-2 block text-sm font-semibold
            text-gray-700 dark:text-gray-300"
          >
            District
          </label>

          <div className="relative">

            <select
              id="historical-district"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              disabled={
                selectedRegion === "All India" ||
                availableDistricts.length === 0
              }
              className={selectStyle}
            >
              <option value="">All Districts</option>

              {availableDistricts.map((district) => (
                <option key={district.name} value={district.name}>
                  {district.currentName
                    ? `${district.name} (${district.currentName})`
                    : district.name}
                </option>
              ))}
            </select>

            <ChevronDown size={18} className={iconStyle} />

          </div>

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

      {/* Selected Census Heading */}
      <div className="flex flex-wrap items-center
        justify-between gap-3">

        <h2 className="text-xl font-bold
          text-gray-900 dark:text-white">
          {selectedDistrict || selectedRegion}
        </h2>

        <span className="rounded-md border border-teal-300
          bg-teal-50 px-3 py-1 text-xs font-semibold
          text-teal-700 dark:border-teal-700
          dark:bg-teal-950 dark:text-teal-400">
          Census {year}
        </span>

      </div>

      {/* Statistical Cards */}
      <div className="grid grid-cols-1 gap-5
        sm:grid-cols-2 lg:grid-cols-3">

        <StatCard
          icon={Users}
          title="Total Population"
          value={formatNumber(selectedData?.population)}
          subtitle={`Census ${year}`}
        />

        <StatCard
          icon={GraduationCap}
          title="Literacy Rate"
          value={formatPercentage(selectedData?.literacy)}
          subtitle="Overall literacy"
        />

        <StatCard
          icon={TrendingUp}
          title="Population Growth"
          value={formatGrowth(selectedData?.populationGrowth)}
          subtitle="Compared with previous census"
          valueColor={
            selectedData?.populationGrowth < 0
              ? "text-red-500"
              : "text-emerald-600 dark:text-emerald-400"
          }
        />

      </div>

      {/* Historical Table Heading */}
      <div className="flex flex-wrap items-center
        justify-between gap-3">

        <h2 className="text-xl font-bold
          text-gray-900 dark:text-white">
          Census History
        </h2>

        <span className="text-sm text-gray-500
          dark:text-gray-400">
          {censusYears.length} census years
        </span>

      </div>

      {/* Historical Census Table */}
      <DataTable
        key={`${selectedRegion}-${selectedDistrict}`}
        columns={columns}
        data={historicalData}
        rowsPerPage={10}
      />

      {/* Information Note */}
      <div className="flex items-start gap-3 rounded-xl
        border border-teal-200 bg-teal-50 p-5
        dark:border-teal-800 dark:bg-teal-950">

        <Info
          size={20}
          className="mt-0.5 shrink-0 text-teal-700
          dark:text-teal-400"
        />

        <div className="space-y-1 text-sm leading-6
          text-teal-800 dark:text-teal-300">

          <p>
            Historical census comparisons may be affected by
            changes in state and district boundaries.
          </p>

          <p>
            Census 2027 statistics will be displayed once
            official datasets are published and verified.
          </p>

          <p>
            All displayed statistics are sourced from official Census of India datasets.
            Unavailable records are marked as N/A.
          </p>

        </div>

      </div>

    </div>
  );
}

export default HistoricalCensus;