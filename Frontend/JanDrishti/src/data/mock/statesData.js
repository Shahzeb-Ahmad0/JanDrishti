import regions from "./regions";

// Temporary demonstration data
const stateStatistics = {
  "1991": {},

  "2001": {},

  "2011": {
    "Uttar Pradesh": {
      population: 199812341,
      male: 104480510,
      female: 95331831,
      literacy: 67.68,
      maleLiteracy: 77.28,
      femaleLiteracy: 57.18,
      sexRatio: 912,
      populationDensity: 829,
      populationGrowth: 20.23,
      ruralPercentage: 77.73,
      urbanPercentage: 22.27,
    },

    "Maharashtra": {
      population: 112374333,
      male: 58243056,
      female: 54131277,
      literacy: 82.34,
      maleLiteracy: 88.38,
      femaleLiteracy: 75.87,
      sexRatio: 929,
      populationDensity: 365,
      populationGrowth: 15.99,
      ruralPercentage: 54.78,
      urbanPercentage: 45.22,
    },

    "Bihar": {
      population: 104099452,
      male: 54278157,
      female: 49821295,
      literacy: 61.8,
      maleLiteracy: 71.2,
      femaleLiteracy: 51.5,
      sexRatio: 918,
      populationDensity: 1106,
      populationGrowth: 25.42,
      ruralPercentage: 88.71,
      urbanPercentage: 11.29,
    },

    "West Bengal": {
      population: 91276115,
      male: 46809027,
      female: 44467088,
      literacy: 76.26,
      maleLiteracy: 81.69,
      femaleLiteracy: 70.54,
      sexRatio: 950,
      populationDensity: 1028,
      populationGrowth: 13.84,
      ruralPercentage: 68.13,
      urbanPercentage: 31.87,
    },

    "Madhya Pradesh": {
      population: 72626809,
      male: 37612306,
      female: 35014503,
      literacy: 69.32,
      maleLiteracy: 78.73,
      femaleLiteracy: 59.24,
      sexRatio: 931,
      populationDensity: 236,
      populationGrowth: 20.35,
      ruralPercentage: 72.37,
      urbanPercentage: 27.63,
    },

    "Tamil Nadu": {
      population: 72147030,
      male: 36137975,
      female: 36009055,
      literacy: 80.09,
      maleLiteracy: 86.77,
      femaleLiteracy: 73.44,
      sexRatio: 996,
      populationDensity: 555,
      populationGrowth: 15.61,
      ruralPercentage: 51.6,
      urbanPercentage: 48.4,
    },

    "Rajasthan": {
      population: 68548437,
      male: 35550997,
      female: 32997440,
      literacy: 66.11,
      maleLiteracy: 79.19,
      femaleLiteracy: 52.12,
      sexRatio: 928,
      populationDensity: 200,
      populationGrowth: 21.31,
      ruralPercentage: 75.13,
      urbanPercentage: 24.87,
    },

    "Karnataka": {
      population: 61095297,
      male: 30966657,
      female: 30128640,
      literacy: 75.36,
      maleLiteracy: 82.47,
      femaleLiteracy: 68.08,
      sexRatio: 973,
      populationDensity: 319,
      populationGrowth: 15.6,
      ruralPercentage: 61.33,
      urbanPercentage: 38.67,
    },

    "Gujarat": {
      population: 60439692,
      male: 31491260,
      female: 28948432,
      literacy: 78.03,
      maleLiteracy: 85.75,
      femaleLiteracy: 69.68,
      sexRatio: 919,
      populationDensity: 308,
      populationGrowth: 19.28,
      ruralPercentage: 57.4,
      urbanPercentage: 42.6,
    },

    "Kerala": {
      population: 33406061,
      male: 16027412,
      female: 17378649,
      literacy: 94.0,
      maleLiteracy: 96.11,
      femaleLiteracy: 92.07,
      sexRatio: 1084,
      populationDensity: 860,
      populationGrowth: 4.91,
      ruralPercentage: 52.28,
      urbanPercentage: 47.72,
    },

    "Delhi": {
      population: 16787941,
      male: 8987326,
      female: 7800615,
      literacy: 86.21,
      maleLiteracy: 90.94,
      femaleLiteracy: 80.76,
      sexRatio: 868,
      populationDensity: 11297,
      populationGrowth: 21.21,
      ruralPercentage: 2.5,
      urbanPercentage: 97.5,
    },
  },

  "2027": {},
};

const statesData = {};

Object.keys(regions).forEach((year) => {
  statesData[year] = regions[year].map((region) => {
    const data = stateStatistics[year]?.[region];

    return {
      name: region,
      population: data?.population ?? null,
      male: data?.male ?? null,
      female: data?.female ?? null,
      literacy: data?.literacy ?? null,
      maleLiteracy: data?.maleLiteracy ?? null,
      femaleLiteracy: data?.femaleLiteracy ?? null,
      sexRatio: data?.sexRatio ?? null,
      populationDensity: data?.populationDensity ?? null,
      populationGrowth: data?.populationGrowth ?? null,
      ruralPercentage: data?.ruralPercentage ?? null,
      urbanPercentage: data?.urbanPercentage ?? null,
    };
  });
});

export default statesData;