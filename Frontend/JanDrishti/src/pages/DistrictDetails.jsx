import { useContext } from "react";
import { Link, useParams } from "react-router-dom";

import {
  House,
  VenusAndMars,
  Users,
  TrendingUp,
  ChevronRight,
  ArrowLeft,
  Database,
} from "lucide-react";

import { CensusContext } from "../context/CensusContext";

import PopulationBanner from "../components/dashboard/PopulationBanner";
import StatCard from "../components/dashboard/StatCard";
import LiteracyPanel from "../components/dashboard/LiteracyPanel";
import ReligionPanel from "../components/dashboard/ReligionPanel";
import CastePanel from "../components/dashboard/CastePanel";


function DistrictDetails() {
  const { stateName, districtName } = useParams();

  const { year, districtsData } = useContext(CensusContext);

  const district = districtsData[year]?.[stateName]?.find(
    (item) =>
      item.name === districtName ||
      item.currentName === districtName
  );

  const previousYears = {
    "1991": "1981",
    "2001": "1991",
    "2011": "2001",
    "2027": "2011",
  };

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

        <Link
          to={`/states/${encodeURIComponent(stateName)}`}
          className="transition-colors hover:text-teal-600"
        >
          {stateName}
        </Link>

        <ChevronRight size={16} />

        <span className="font-medium text-teal-700
          dark:text-teal-400">
          {district?.name ?? districtName}
        </span>

      </div>

      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row
        sm:items-center sm:justify-between">

        <div>

          <div className="flex flex-wrap items-center gap-3">

            <h1 className="text-3xl font-bold tracking-tight
              text-gray-900 md:text-4xl dark:text-white">
              {district?.name ?? districtName} in Numbers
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
            {stateName}

            {district?.currentName && (
              <span> · Currently known as {district.currentName}</span>
            )}
          </p>

        </div>

        {/* Back Button */}
        <Link
          to={`/states/${encodeURIComponent(stateName)}`}
          className="flex w-fit items-center gap-2
          rounded-xl border border-gray-300 bg-white
          px-4 py-3 text-sm font-medium text-gray-700
          transition-colors hover:bg-gray-50
          dark:border-gray-600 dark:bg-gray-800
          dark:text-gray-200 dark:hover:bg-gray-700"
        >
          <ArrowLeft size={18} />
          Back to {stateName}
        </Link>

      </div>

      {/* Data Availability */}
      {!district ? (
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
              ? "District statistics will appear once official datasets are published and verified."
              : `Census ${year} statistics for ${districtName} are currently unavailable.`}

          </p>

        </div>
      ) : (
        <>
          {/* Population Banner */}
          <PopulationBanner
            population={district.population}
            male={district.male}
            female={district.female}
          />

          {/* Statistical Cards */}
          <div className="grid grid-cols-1 gap-5
            sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              icon={House}
              title="Rural / Urban"
              value={
                district.ruralPercentage != null &&
                district.urbanPercentage != null
                  ? `${district.ruralPercentage}% / ${district.urbanPercentage}%`
                  : null
              }
              subtitle="Rural and urban population"
            />

            <StatCard
              icon={VenusAndMars}
              title="Sex Ratio"
              value={district.sexRatio}
              subtitle="Females per 1,000 males"
            />

            <StatCard
              icon={Users}
              title="Population Density"
              value={district.populationDensity}
              subtitle="People per km²"
            />

            <StatCard
              icon={TrendingUp}
              title="Population Growth"
              value={
                district.populationGrowth != null
                  ? `${district.populationGrowth > 0 ? "+" : ""}${district.populationGrowth}%`
                  : null
              }
              subtitle={`Since ${previousYears[year]}`}
              valueColor={
                district.populationGrowth < 0
                  ? "text-red-500"
                  : "text-emerald-600 dark:text-emerald-400"
              }
            />

          </div>

          {/* Demographic Panels */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

            <LiteracyPanel
              overall={district.literacy}
              male={district.maleLiteracy}
              female={district.femaleLiteracy}
            />

            <ReligionPanel
              religions={district.religions ?? []}
            />

            <CastePanel
              castes={district.castes ?? []}
            />

          </div>
        </>
      )}

    </div>
  );
}

export default DistrictDetails;