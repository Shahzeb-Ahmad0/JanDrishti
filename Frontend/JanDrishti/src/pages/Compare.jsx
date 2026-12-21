import { useState, useContext } from "react";

import {
  ArrowLeftRight,
  History,
  ChevronDown,
  Info,
} from "lucide-react";

import { CensusContext } from "../context/CensusContext";



function Compare() {
  const {
    year,
    censusYears,
    statesData,
    overviewData,
    religionData,
    casteData,
    regions,
  } = useContext(CensusContext);

  const [mode, setMode] = useState("states");

  const [firstState, setFirstState] = useState("Uttar Pradesh");
  const [secondState, setSecondState] = useState("Maharashtra");

  const [firstYear, setFirstYear] = useState("2001");
  const [secondYear, setSecondYear] = useState("2011");

  const [historicalRegion, setHistoricalRegion] =
    useState("All India");

  const availableStates = regions[year] || [];

  const historicalRegions = [
    "All India",
    ...(regions[firstYear] || []).filter((region) =>
      regions[secondYear]?.includes(region)
    ),
  ];

  const selectedFirstState = availableStates.includes(firstState)
    ? firstState
    : availableStates[0];

  const selectedSecondState =
    availableStates.includes(secondState) &&
    secondState !== selectedFirstState
      ? secondState
      : availableStates.find(
          (state) => state !== selectedFirstState
        );

  const selectedHistoricalRegion =
    historicalRegions.includes(historicalRegion)
      ? historicalRegion
      : "All India";

  // Get Census Data
  function getCensusData(selectedYear, region) {
    const data =
      region === "All India"
        ? overviewData[selectedYear]?.["All India"]
        : statesData[selectedYear]?.find(
            (state) => state.name === region
          );

    const religions =
      religionData[selectedYear]?.[region] || [];

    const castes =
      casteData[selectedYear]?.[region] || [];

    return {
      population: data?.population,
      male: data?.male,
      female: data?.female,

      literacy:
        region === "All India"
          ? data?.literacy?.overall
          : data?.literacy,

      maleLiteracy:
        region === "All India"
          ? data?.literacy?.male
          : data?.maleLiteracy,

      femaleLiteracy:
        region === "All India"
          ? data?.literacy?.female
          : data?.femaleLiteracy,

      ruralPercentage: data?.ruralPercentage,
      urbanPercentage: data?.urbanPercentage,

      sexRatio: data?.sexRatio,
      populationDensity: data?.populationDensity,
      populationGrowth: data?.populationGrowth,

      religions,
      castes,
    };
  }

  const firstData =
    mode === "states"
      ? getCensusData(year, selectedFirstState)
      : getCensusData(firstYear, selectedHistoricalRegion);

  const secondData =
    mode === "states"
      ? getCensusData(year, selectedSecondState)
      : getCensusData(secondYear, selectedHistoricalRegion);

  // Swap Selection
  function swapSelection() {
    if (mode === "states") {
      setFirstState(selectedSecondState);
      setSecondState(selectedFirstState);
    } else {
      setFirstYear(secondYear);
      setSecondYear(firstYear);
    }
  }

  // Format Values
  function formatValue(value, type) {
    if (value == null) return "N/A";

    if (type === "percentage") {
      return `${value.toFixed(2)}%`;
    }

    return value.toLocaleString("en-IN");
  }

  // Calculate Difference
  function getDifference(first, second, type) {
    if (first == null || second == null) return "N/A";

    const difference = second - first;

    const sign = difference > 0 ? "+" : "";

    if (type === "percentage") {
      return `${sign}${difference.toFixed(2)} pp`;
    }

    return `${sign}${difference.toLocaleString("en-IN")}`;
  }

  // Calculate Percentage Change
  function getPercentageChange(first, second, type) {
    if (
      first == null ||
      second == null ||
      first === 0 ||
      type === "percentage"
    ) {
      return "N/A";
    }

    const change = ((second - first) / first) * 100;

    return `${change > 0 ? "+" : ""}${change.toFixed(2)}%`;
  }

  // Religion Categories
  const religionNames = [
    ...new Set([
      ...firstData.religions.map((item) => item.name),
      ...secondData.religions.map((item) => item.name),
    ]),
  ];

  // Caste Categories
  const casteNames = [
    ...new Set([
      ...firstData.castes.map((item) => item.name),
      ...secondData.castes.map((item) => item.name),
    ]),
  ];

  // Comparison Sections
  const comparisonSections = [
    {
      title: "Population",
      rows: [
        {
          label: "Total Population",
          first: firstData.population,
          second: secondData.population,
        },
        {
          label: "Male Population",
          first: firstData.male,
          second: secondData.male,
        },
        {
          label: "Female Population",
          first: firstData.female,
          second: secondData.female,
        },
        {
          label: "Rural Population",
          first: firstData.ruralPercentage,
          second: secondData.ruralPercentage,
          type: "percentage",
        },
        {
          label: "Urban Population",
          first: firstData.urbanPercentage,
          second: secondData.urbanPercentage,
          type: "percentage",
        },
      ],
    },

    {
      title: "Demographic Indicators",
      rows: [
        {
          label: "Sex Ratio",
          first: firstData.sexRatio,
          second: secondData.sexRatio,
        },
        {
          label: "Population Density (per km²)",
          first: firstData.populationDensity,
          second: secondData.populationDensity,
        },
        {
          label: "Population Growth",
          first: firstData.populationGrowth,
          second: secondData.populationGrowth,
          type: "percentage",
        },
      ],
    },

    {
      title: "Education & Literacy",
      rows: [
        {
          label: "Overall Literacy",
          first: firstData.literacy,
          second: secondData.literacy,
          type: "percentage",
        },
        {
          label: "Male Literacy",
          first: firstData.maleLiteracy,
          second: secondData.maleLiteracy,
          type: "percentage",
        },
        {
          label: "Female Literacy",
          first: firstData.femaleLiteracy,
          second: secondData.femaleLiteracy,
          type: "percentage",
        },
      ],
    },

    {
      title: "Religion-wise Population Share",
      rows: religionNames.map((name) => ({
        label: name,
        first: firstData.religions.find(
          (item) => item.name === name
        )?.percentage,
        second: secondData.religions.find(
          (item) => item.name === name
        )?.percentage,
        type: "percentage",
      })),
    },

    {
      title: "Caste & Social Groups",
      rows: casteNames.map((name) => ({
        label: name,
        first: firstData.castes.find(
          (item) => item.name === name
        )?.percentage,
        second: secondData.castes.find(
          (item) => item.name === name
        )?.percentage,
        type: "percentage",
      })),
    },
  ];

  const selectStyle = `w-full cursor-pointer appearance-none
    rounded-xl border border-gray-300 bg-white
    py-3 pl-4 pr-10 text-sm font-medium
    text-gray-800 outline-none transition-all
    focus:border-teal-600 focus:ring-2
    focus:ring-teal-100 dark:border-gray-600
    dark:bg-gray-800 dark:text-white
    dark:focus:ring-teal-900`;

  const iconStyle = `pointer-events-none absolute right-4
    top-1/2 -translate-y-1/2 text-gray-500
    dark:text-gray-300`;

  return (
    <div className="flex flex-col gap-6">

      {/* Page Heading */}
      <div>

        <h1 className="text-3xl font-bold tracking-tight
          text-gray-900 md:text-4xl dark:text-white">
          Compare Census Data
        </h1>

        <p className="mt-2 text-sm text-gray-500
          dark:text-gray-400">
          Compare demographic statistics across states
          and census years.
        </p>

      </div>

      {/* Comparison Mode */}
      <div className="flex w-fit flex-wrap gap-2 rounded-xl
        border border-gray-200 bg-white p-1.5
        dark:border-gray-700 dark:bg-gray-800">

        <button
          onClick={() => setMode("states")}
          className={`flex items-center gap-2 rounded-lg
            px-5 py-3 text-sm font-semibold transition-all
            ${
              mode === "states"
                ? "bg-[#075E59] text-white"
                : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
            }`}
        >
          <ArrowLeftRight size={18} />
          State Comparison
        </button>

        <button
          onClick={() => setMode("history")}
          className={`flex items-center gap-2 rounded-lg
            px-5 py-3 text-sm font-semibold transition-all
            ${
              mode === "history"
                ? "bg-[#075E59] text-white"
                : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
            }`}
        >
          <History size={18} />
          Historical Comparison
        </button>

      </div>

      {/* Selection Panel */}
      <div className="rounded-2xl border border-gray-200
        bg-white p-6 shadow-sm dark:border-gray-700
        dark:bg-gray-800">

        {mode === "states" ? (
          <>
            <h2 className="mb-5 text-lg font-semibold
              text-gray-900 dark:text-white">
              Compare States — Census {year}
            </h2>

            <div className="flex flex-col items-center
              gap-5 md:flex-row">

              {/* First State */}
              <div className="relative w-full">

                <select
                  value={selectedFirstState}
                  onChange={(e) => setFirstState(e.target.value)}
                  aria-label="First state"
                  className={selectStyle}
                >
                  {availableStates.map((state) => (
                    <option
                      key={state}
                      value={state}
                      disabled={state === selectedSecondState}
                    >
                      {state}
                    </option>
                  ))}
                </select>

                <ChevronDown size={18} className={iconStyle} />

              </div>

              {/* Swap Button */}
              <button
                onClick={swapSelection}
                aria-label="Swap states"
                className="shrink-0 rounded-full bg-teal-50
                p-3 text-teal-700 transition-colors
                hover:bg-teal-100 dark:bg-teal-950
                dark:text-teal-400"
              >
                <ArrowLeftRight size={22} />
              </button>

              {/* Second State */}
              <div className="relative w-full">

                <select
                  value={selectedSecondState}
                  onChange={(e) => setSecondState(e.target.value)}
                  aria-label="Second state"
                  className={selectStyle}
                >
                  {availableStates.map((state) => (
                    <option
                      key={state}
                      value={state}
                      disabled={state === selectedFirstState}
                    >
                      {state}
                    </option>
                  ))}
                </select>

                <ChevronDown size={18} className={iconStyle} />

              </div>

            </div>
          </>
        ) : (
          <>
            <h2 className="mb-5 text-lg font-semibold
              text-gray-900 dark:text-white">
              Compare Census Years
            </h2>

            <div className="flex flex-col items-center
              gap-5 md:flex-row">

              {/* Region Selection */}
              <div className="relative w-full">

                <select
                  value={selectedHistoricalRegion}
                  onChange={(e) =>
                    setHistoricalRegion(e.target.value)
                  }
                  aria-label="Historical region"
                  className={selectStyle}
                >
                  {historicalRegions.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>

                <ChevronDown size={18} className={iconStyle} />

              </div>

              {/* First Year */}
              <div className="relative w-full">

                <select
                  value={firstYear}
                  onChange={(e) => setFirstYear(e.target.value)}
                  aria-label="First census year"
                  className={selectStyle}
                >
                  {censusYears.map((item) => (
                    <option
                      key={item}
                      value={item}
                      disabled={item === secondYear}
                    >
                      Census {item}
                    </option>
                  ))}
                </select>

                <ChevronDown size={18} className={iconStyle} />

              </div>

              {/* Swap Button */}
              <button
                onClick={swapSelection}
                aria-label="Swap census years"
                className="shrink-0 rounded-full bg-teal-50
                p-3 text-teal-700 transition-colors
                hover:bg-teal-100 dark:bg-teal-950
                dark:text-teal-400"
              >
                <ArrowLeftRight size={22} />
              </button>

              {/* Second Year */}
              <div className="relative w-full">

                <select
                  value={secondYear}
                  onChange={(e) => setSecondYear(e.target.value)}
                  aria-label="Second census year"
                  className={selectStyle}
                >
                  {censusYears.map((item) => (
                    <option
                      key={item}
                      value={item}
                      disabled={item === firstYear}
                    >
                      Census {item}
                    </option>
                  ))}
                </select>

                <ChevronDown size={18} className={iconStyle} />

              </div>

            </div>
          </>
        )}

      </div>

      {/* Comparison Table */}
      <div className="overflow-hidden rounded-2xl border
        border-gray-200 bg-white shadow-sm
        dark:border-gray-700 dark:bg-gray-800">

        <div className="overflow-x-auto">

          <table className="w-full whitespace-nowrap text-left">

            <thead className="bg-[#075E59] text-white">

              <tr>
                <th className="px-6 py-5 text-sm font-semibold">
                  Indicator
                </th>

                <th className="px-6 py-5 text-sm font-semibold">
                  {mode === "states"
                    ? selectedFirstState
                    : `Census ${firstYear}`}
                </th>

                <th className="px-6 py-5 text-sm font-semibold">
                  {mode === "states"
                    ? selectedSecondState
                    : `Census ${secondYear}`}
                </th>

                <th className="px-6 py-5 text-sm font-semibold">
                  Difference
                </th>

                <th className="px-6 py-5 text-sm font-semibold">
                  Change (%)
                </th>
              </tr>

            </thead>

            {comparisonSections.map((section) => (
              <tbody
                key={section.title}
                className="divide-y divide-gray-200
                dark:divide-gray-700"
              >

                {/* Section Heading */}
                <tr className="bg-teal-50 dark:bg-teal-950">

                  <th
                    colSpan={5}
                    className="px-6 py-4 text-sm font-bold
                    text-teal-800 dark:text-teal-300"
                  >
                    {section.title}
                  </th>

                </tr>

                {/* Comparison Rows */}
                {section.rows.length > 0 ? (
                  section.rows.map((row) => (
                    <tr
                      key={row.label}
                      className="transition-colors hover:bg-gray-50
                      dark:hover:bg-gray-700"
                    >

                      <td className="px-6 py-4 text-sm font-medium
                        text-gray-800 dark:text-gray-200">
                        {row.label}
                      </td>

                      <td className="px-6 py-4 text-sm
                        text-gray-700 dark:text-gray-300">
                        {formatValue(row.first, row.type)}
                      </td>

                      <td className="px-6 py-4 text-sm
                        text-gray-700 dark:text-gray-300">
                        {formatValue(row.second, row.type)}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold
                        text-teal-700 dark:text-teal-400">
                        {getDifference(
                          row.first,
                          row.second,
                          row.type
                        )}
                      </td>

                      <td className="px-6 py-4 text-sm font-medium
                        text-gray-700 dark:text-gray-300">
                        {getPercentageChange(
                          row.first,
                          row.second,
                          row.type
                        )}
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-5 text-center text-sm
                      text-gray-500 dark:text-gray-400"
                    >
                      Data not available
                    </td>
                  </tr>
                )}

              </tbody>
            ))}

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

        <div className="space-y-1 text-sm leading-6
          text-teal-800 dark:text-teal-300">

          <p>
            Differences are calculated from the first selection
            to the second selection.
          </p>

          <p>
            Percentage differences are displayed in percentage
            points (pp).
          </p>

          <p>
            Historical comparisons may be affected by changes
            in geographical boundaries.
          </p>

          <p>
            All displayed statistics are sourced from official Census of India datasets.
            Unavailable statistics are marked as N/A.
            Historical figures may differ in geographic coverage.
          </p>

        </div>

      </div>

    </div>
  );
}

export default Compare;