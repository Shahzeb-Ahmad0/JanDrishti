import { useContext } from "react";

import {
  House,
  VenusAndMars,
  Users,
  TrendingUp,
  Clock,
} from "lucide-react";

import { CensusContext } from "../context/CensusContext";

import PopulationBanner from "../components/dashboard/PopulationBanner";
import StatCard from "../components/dashboard/StatCard";
import LiteracyPanel from "../components/dashboard/LiteracyPanel";
import ReligionPanel from "../components/dashboard/ReligionPanel";
import CastePanel from "../components/dashboard/CastePanel";
import RegionSelector from "../components/dashboard/RegionSelector";

function Overview() {
  const { year, selectedRegion, overviewData } =
    useContext(CensusContext);

  const data = overviewData[year]?.[selectedRegion];

  return (
    <div className="flex flex-col gap-6">

      {/* Heading and Region Selector */}
      <div className="flex flex-col gap-4 sm:flex-row
        sm:items-center sm:justify-between">

        <div className="flex flex-wrap items-center gap-3">

          <h1 className="text-3xl font-bold tracking-tight
            text-gray-900 md:text-4xl dark:text-white">

            {selectedRegion === "All India"
              ? "India"
              : selectedRegion} in Numbers

          </h1>

          {data && (
            <span className="rounded-md border border-emerald-300
              bg-emerald-50 px-3 py-1 text-xs font-semibold
              text-emerald-700 dark:bg-emerald-950
              dark:text-emerald-400">

              Official Census Data

            </span>
          )}

        </div>

        <RegionSelector />
      </div>

      {/* Census Data Availability */}
      {!data ? (
        <div className="flex flex-col items-center justify-center
          rounded-2xl border border-gray-200 bg-white
          px-6 py-24 text-center shadow-sm
          dark:border-gray-700 dark:bg-gray-800">

          <div className="mb-5 rounded-full bg-teal-50
            p-5 dark:bg-teal-950">

            <Clock
              size={45}
              className="text-teal-700 dark:text-teal-400"
            />

          </div>

          <h2 className="text-2xl font-bold text-gray-900
            dark:text-white">

            {year === "2027"
              ? "Awaiting Official Census Results"
              : "Data Not Available"}

          </h2>

          <p className="mt-3 max-w-md text-sm leading-6
            text-gray-500 dark:text-gray-400">

            {year === "2027"
              ? "Census 2027 statistics will appear here once official datasets are published, verified and imported."
              : `Census ${year} data for ${selectedRegion} is currently unavailable.`}

          </p>

        </div>
      ) : (
        <>

          {/* Population Banner */}
          <PopulationBanner
            population={data.population}
            male={data.male}
            female={data.female}
          />

          {/* Statistical Cards */}
          <div className="grid grid-cols-1 gap-5
            sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              icon={House}
              title="Rural / Urban"
              value={
                data.ruralPercentage != null &&
                data.urbanPercentage != null
                  ? `${data.ruralPercentage}% / ${data.urbanPercentage}%`
                  : null
              }
              subtitle="Rural and urban population"
            />

            <StatCard
              icon={VenusAndMars}
              title="Sex Ratio"
              value={data.sexRatio}
              subtitle="Females per 1,000 males"
            />

            <StatCard
              icon={Users}
              title="Population Density"
              value={data.populationDensity}
              subtitle="People per km²"
            />

            <StatCard
              icon={TrendingUp}
              title="Population Growth"
              value={
                data.populationGrowth != null
                  ? `${data.populationGrowth > 0 ? "+" : ""}${data.populationGrowth}%`
                  : null
              }
              subtitle={`Since ${data.previousYear}`}
              valueColor={
                data.populationGrowth < 0
                  ? "text-red-500"
                  : "text-emerald-600 dark:text-emerald-400"
              }
            />

          </div>

          {/* Demographic Panels */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

            <LiteracyPanel
              overall={data.literacy?.overall}
              male={data.literacy?.male}
              female={data.literacy?.female}
            />

            <ReligionPanel
              religions={data.religions ?? []}
            />

            <CastePanel
              castes={data.castes ?? []}
            />

          </div>

          {/* Geographic Coverage Note */}
          {data.coverageNote && (
            <div className="rounded-xl border border-gray-200
              bg-white p-4 text-sm text-gray-600
              dark:border-gray-700 dark:bg-gray-800
              dark:text-gray-300">

              {data.coverageNote}

            </div>
          )}

          {/* Official Data Sources */}
          {Object.keys(data.sources ?? {}).length > 0 && (
            <div className="flex flex-wrap items-center gap-4
              text-xs text-gray-500 dark:text-gray-400">

              <span>Official Sources:</span>

              {Object.entries(data.sources).map(([name, url]) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="capitalize font-medium
                    text-teal-700 hover:underline
                    dark:text-teal-400"
                >
                  {name}
                </a>
              ))}

            </div>
          )}

        </>
      )}

    </div>
  );
}

export default Overview;