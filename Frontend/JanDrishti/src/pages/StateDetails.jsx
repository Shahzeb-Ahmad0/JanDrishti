import { useContext, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  House,
  VenusAndMars,
  Users,
  TrendingUp,
  ChevronRight,
  ArrowLeft,
  Database,
  Search,
} from "lucide-react";

import { CensusContext } from "../context/CensusContext";

import PopulationBanner from "../components/dashboard/PopulationBanner";
import StatCard from "../components/dashboard/StatCard";
import LiteracyPanel from "../components/dashboard/LiteracyPanel";
import ReligionPanel from "../components/dashboard/ReligionPanel";
import CastePanel from "../components/dashboard/CastePanel";
import DataTable from "../components/common/DataTable";

function StateDetails() {
  const { stateName } = useParams();

  const {
    year,
    statesData,
    districtsData,
    religionData,
    casteData,
  } = useContext(CensusContext);

  const state = statesData[year]?.find(
    (item) => item.name === stateName
  );

  const previousYears = {
    "1991": "1981",
    "2001": "1991",
    "2011": "2001",
    "2027": "2011",
  };

  const [districtSearch, setDistrictSearch] = useState("");

  const districts = districtsData[year]?.[stateName] || [];

  // Filter Districts
  const filteredDistricts = districts.filter((district) => {
    const query = districtSearch.trim().toLowerCase();

    return (
      district.name.toLowerCase().includes(query) ||
      district.currentName?.toLowerCase().includes(query)
    );
  });

  // Format Numbers
  function formatNumber(value) {
    return value != null
      ? value.toLocaleString("en-IN")
      : "N/A";
  }

  // District Table Columns
  const columns = [
    {
      key: "name",
      label: "District",
      render: (value, row) => (
        <Link
          to={`/states/${encodeURIComponent(stateName)}/${encodeURIComponent(value)}`}
          className="font-semibold text-teal-700
            hover:underline dark:text-teal-400"
        >
          {value}

          {row.currentName && (
            <span className="ml-1 text-xs font-normal
              text-gray-500 dark:text-gray-400">
              ({row.currentName})
            </span>
          )}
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
      render: (value) =>
        value != null ? `${value}%` : "N/A",
    },
    {
      key: "sexRatio",
      label: "Sex Ratio",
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
      render: (value) =>
        value != null ? (
          <span
            className={`font-semibold ${
              value >= 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-red-500"
            }`}
          >
            {value > 0 ? "+" : ""}
            {value}%
          </span>
        ) : (
          "N/A"
        ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">

      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2
        text-sm text-gray-500 dark:text-gray-400">

        <Link
          to="/"
          className="transition-colors hover:text-teal-600"
        >
          India
        </Link>

        <ChevronRight size={16} />

        <Link
          to="/states"
          className="transition-colors hover:text-teal-600"
        >
          States & Districts
        </Link>

        <ChevronRight size={16} />

        <span className="font-medium text-teal-700
          dark:text-teal-400">
          {stateName}
        </span>

      </div>

      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row
        sm:items-center sm:justify-between">

        <div className="flex flex-wrap items-center gap-3">

          <h1 className="text-3xl font-bold tracking-tight
            text-gray-900 md:text-4xl dark:text-white">

            {stateName} in Numbers

          </h1>

          <span className="rounded-md border border-teal-300
            bg-teal-50 px-3 py-1 text-xs font-semibold
            text-teal-700 dark:border-teal-700
            dark:bg-teal-950 dark:text-teal-400">

            Census {year}

          </span>

        </div>

        <Link
          to="/states"
          className="flex w-fit items-center gap-2
            rounded-xl border border-gray-300 bg-white
            px-4 py-3 text-sm font-medium text-gray-700
            transition-colors hover:bg-gray-50
            dark:border-gray-600 dark:bg-gray-800
            dark:text-gray-200 dark:hover:bg-gray-700"
        >
          <ArrowLeft size={18} />
          Back to States
        </Link>

      </div>

      {/* Data Availability */}
      {!state ? (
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
              ? "Statistics will appear once official datasets are published and verified."
              : `Census ${year} statistics for ${stateName} are currently unavailable.`}

          </p>

        </div>
      ) : (
        <>

          {/* Population Banner */}
          <PopulationBanner
            population={state.population}
            male={state.male}
            female={state.female}
          />

          {/* Statistical Cards */}
          <div className="grid grid-cols-1 gap-5
            sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              icon={House}
              title="Rural / Urban"
              value={
                state.ruralPercentage != null &&
                state.urbanPercentage != null
                  ? `${state.ruralPercentage}% / ${state.urbanPercentage}%`
                  : null
              }
              subtitle="Rural and urban population"
            />

            <StatCard
              icon={VenusAndMars}
              title="Sex Ratio"
              value={state.sexRatio}
              subtitle="Females per 1,000 males"
            />

            <StatCard
              icon={Users}
              title="Population Density"
              value={state.populationDensity}
              subtitle="People per km²"
            />

            <StatCard
              icon={TrendingUp}
              title="Population Growth"
              value={
                state.populationGrowth != null
                  ? `${state.populationGrowth > 0 ? "+" : ""}${state.populationGrowth}%`
                  : null
              }
              subtitle={`Since ${previousYears[year]}`}
              valueColor={
                state.populationGrowth < 0
                  ? "text-red-500"
                  : "text-emerald-600 dark:text-emerald-400"
              }
            />

          </div>

          {/* Demographic Panels */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

            <LiteracyPanel
              overall={state.literacy}
              male={state.maleLiteracy}
              female={state.femaleLiteracy}
            />

            <ReligionPanel
              religions={religionData[year]?.[stateName] ?? []}
            />

            <CastePanel
              castes={casteData[year]?.[stateName] ?? []}
            />

          </div>

          {/* District Section */}
          <div className="mt-2">

            <h2 className="text-2xl font-bold
              text-gray-900 dark:text-white">

              Districts of {stateName}

            </h2>

            <p className="mt-2 text-sm text-gray-500
              dark:text-gray-400">
              Explore district-wise census statistics.
            </p>

          </div>

          {/* District Search */}
          <div className="flex flex-col gap-4 sm:flex-row
            sm:items-center sm:justify-between">

            <div className="relative w-full sm:max-w-md">

              <Search
                size={19}
                className="absolute left-4 top-1/2
                  -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search districts..."
                value={districtSearch}
                onChange={(e) => setDistrictSearch(e.target.value)}
                aria-label="Search districts"
                className="w-full rounded-xl border border-gray-300
                  bg-white py-3 pl-12 pr-4 text-sm text-gray-800
                  outline-none transition-all duration-200
                  focus:border-teal-600 focus:ring-2
                  focus:ring-teal-100 dark:border-gray-600
                  dark:bg-gray-800 dark:text-white
                  dark:focus:ring-teal-900"
              />

            </div>

            <span className="text-sm text-gray-500
              dark:text-gray-400">

              {filteredDistricts.length} districts found

            </span>

          </div>

          {/* District Table */}
          <DataTable
            key={`${year}-${stateName}-${districtSearch}`}
            columns={columns}
            data={filteredDistricts}
            rowsPerPage={5}
          />

        </>
      )}

    </div>
  );
}

export default StateDetails;