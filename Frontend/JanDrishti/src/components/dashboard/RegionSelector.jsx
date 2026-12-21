import { useContext } from "react";
import { ChevronDown } from "lucide-react";

import { CensusContext } from "../../context/CensusContext";

function RegionSelector({ onRegionChange, className = "" }) {
  const {
    year,
    selectedRegion,
    changeRegion,
    regions,
  } = useContext(CensusContext);

  const availableRegions = [
    "All India",
    ...(regions[year] || []),
  ];

  function handleChange(e) {
    const region = e.target.value;

    changeRegion(region);

    if (onRegionChange) {
      onRegionChange(region);
    }
  }

  return (
    <div className={`relative w-full sm:w-60 ${className}`}>

      <select
        value={selectedRegion}
        onChange={handleChange}
        aria-label="Select region"
        className="w-full cursor-pointer appearance-none
          rounded-xl border border-gray-300 bg-white
          py-3 pl-4 pr-10 text-sm font-medium
          text-gray-800 outline-none transition-all
          duration-200 focus:border-teal-600
          focus:ring-2 focus:ring-teal-100
          dark:border-gray-600 dark:bg-gray-800
          dark:text-white dark:focus:ring-teal-900"
      >
        {availableRegions.map((region) => (
          <option key={region} value={region}>
            {region}
          </option>
        ))}
      </select>

      <ChevronDown
        size={20}
        className="pointer-events-none absolute right-4
          top-1/2 -translate-y-1/2 text-gray-600
          dark:text-gray-300"
      />

    </div>
  );
}

export default RegionSelector;