import overviewData from "./overviewData";
const religionNames = [
  "Hindu",
  "Muslim",
  "Christian",
  "Sikh",
  "Buddhist",
  "Jain",
  "Other Religions and Persuasions",
  "Religion Not Stated",
];

const religionData = {
  "1991": {
    "All India": [
      ...overviewData["1991"]["All India"].religions,
      {
        name: "Sikh",
        population: 16259845,
        percentage: 1.92,
      },
      {
        name: "Buddhist",
        population: 6387500,
        percentage: 0.76,
      },
      {
        name: "Jain",
        population: 3352706,
        percentage: 0.4,
      },
      {
        name: "Other Religions and Persuasions",
        population: null,
        percentage: null,
      },
      {
        name: "Religion Not Stated",
        population: null,
        percentage: null,
      },
    ],
  },

  "2001": {
    "All India": [
      ...overviewData["2001"]["All India"].religions,
      {
        name: "Sikh",
        population: 19215730,
        percentage: 1.87,
      },
      {
        name: "Buddhist",
        population: 7955207,
        percentage: 0.77,
      },
      {
        name: "Jain",
        population: 4225053,
        percentage: 0.41,
      },
      {
        name: "Other Religions and Persuasions",
        population: 6639626,
        percentage: 0.65,
      },
      {
        name: "Religion Not Stated",
        population: 727588,
        percentage: 0.07,
      },
    ],
  },

  "2011": {
    "All India": [
      ...overviewData["2011"]["All India"].religions,
      {
        name: "Sikh",
        population: 20833116,
        percentage: 1.72,
      },
      {
        name: "Buddhist",
        population: 8442972,
        percentage: 0.7,
      },
      {
        name: "Jain",
        population: 4451753,
        percentage: 0.37,
      },
      {
        name: "Other Religions and Persuasions",
        population: 7937734,
        percentage: 0.66,
      },
      {
        name: "Religion Not Stated",
        population: 2867303,
        percentage: 0.24,
      },
    ],

    "Uttar Pradesh": [
      {
        name: "Hindu",
        population: 159312654,
        percentage: 79.73,
      },
      {
        name: "Muslim",
        population: 38483967,
        percentage: 19.26,
      },
      {
        name: "Christian",
        population: 356448,
        percentage: 0.18,
      },
      {
        name: "Sikh",
        population: 643500,
        percentage: 0.32,
      },
      {
        name: "Buddhist",
        population: 206285,
        percentage: 0.1,
      },
      {
        name: "Jain",
        population: 213267,
        percentage: 0.11,
      },
      {
        name: "Other Religions and Persuasions",
        population: 130598,
        percentage: 0.07,
      },
      {
        name: "Religion Not Stated",
        population: 465622,
        percentage: 0.23,
      },
    ],

    "Maharashtra": [
      {
        name: "Hindu",
        population: 89703057,
        percentage: 79.83,
      },
      {
        name: "Muslim",
        population: 12971152,
        percentage: 11.54,
      },
      {
        name: "Christian",
        population: 1080073,
        percentage: 0.96,
      },
      {
        name: "Sikh",
        population: 223247,
        percentage: 0.2,
      },
      {
        name: "Buddhist",
        population: 6531200,
        percentage: 5.81,
      },
      {
        name: "Jain",
        population: 1400349,
        percentage: 1.25,
      },
      {
        name: "Other Religions and Persuasions",
        population: 178965,
        percentage: 0.16,
      },
      {
        name: "Religion Not Stated",
        population: 286290,
        percentage: 0.25,
      },
    ],
  },

  "2027": {},
};

export { religionNames };

export default religionData;