import { useContext } from "react";
import { CensusContext } from "../../context/CensusContext";

function DistrictSelector({ onChange }) {
  const {
    selectedRegion,
    selectedDistrict,
    setSelectedDistrict,
    districtsForRegion,
  } = useContext(CensusContext);

  const districts = districtsForRegion(selectedRegion);

  if (!districts.length) return null;

  return (
    <select
      aria-label="Select district"
      className="w-full cursor-pointer rounded-xl border border-gray-300
        bg-white px-4 py-3 text-sm font-medium text-gray-800
        focus:border-teal-600 dark:border-gray-600 dark:bg-gray-800
        dark:text-white sm:w-60"
      value={selectedDistrict}
      onChange={(event) => {
        setSelectedDistrict(event.target.value);
        onChange?.();
      }}
    >
      <option value="">All Districts</option>

      {districts.map(({ name, currentName }) => (
        <option key={name} value={name}>
          {currentName && currentName !== name
            ? `${name} (${currentName})`
            : name}
        </option>
      ))}

    </select>
  );
}

export default DistrictSelector;