import overviewData from "./overviewData";
import statesData from "./statesData";
import districtsData from "./districtsData";

// Temporary demonstration data

const educationData = {};

Object.keys(overviewData).forEach((year) => {
  const nationalData = overviewData[year]?.["All India"];

  educationData[year] = {
    "All India": {
      overall: nationalData?.literacy?.overall ?? null,
      male: nationalData?.literacy?.male ?? null,
      female: nationalData?.literacy?.female ?? null,
    },

    states: (statesData[year] || []).map((state) => ({
      name: state.name,
      overall: state.literacy ?? null,
      male: state.maleLiteracy ?? null,
      female: state.femaleLiteracy ?? null,
    })),

    districts: {},
  };

  Object.entries(districtsData[year] || {}).forEach(
    ([stateName, districts]) => {
      educationData[year].districts[stateName] = districts.map(
        (district) => ({
          name: district.name,
          currentName: district.currentName ?? null,
          overall: district.literacy ?? null,
          male: district.maleLiteracy ?? null,
          female: district.femaleLiteracy ?? null,
        })
      );
    }
  );
});

export default educationData;