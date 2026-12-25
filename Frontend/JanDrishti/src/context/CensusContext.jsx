import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getDashboard,
  getTracker,
  getMonitorStatus,
} from "../services/censusService";

export const CensusContext = createContext(null);

const censusYears = ["1991", "2001", "2011", "2027"];

function CensusProvider({ children }) {
  const [year, setYear] = useState("2011");
  const [selectedRegion, setSelectedRegion] = useState("All India");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [search, setSearch] = useState("");

  const [dashboards, setDashboards] = useState({});
  const [trackerData, setTrackerData] = useState([]);
  const [monitorStatus, setMonitorStatus] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshError, setRefreshError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Fetch census data from backend
  useEffect(() => {
    let active = true;
    let timer;
    let retryCount = 0;

    const maxRetries = 30;
    const retryDelay = 10000;

    async function loadData(initial = true) {
      if (initial) {
        setLoading(true);
        setError("");
      }

      const years = initial ? censusYears : ["2027"];

      try {
        const [results, tracker, monitor] = await Promise.all([
          Promise.all(years.map((item) => getDashboard(item))),
          getTracker(),
          getMonitorStatus(),
        ]);

        if (!active) return;

        const updatedData = Object.fromEntries(
          results.map((item) => [String(item.year), item])
        );

        setDashboards((previous) => ({
          ...previous,
          ...updatedData,
        }));

        setTrackerData(tracker);
        setMonitorStatus(monitor);
        setRefreshError("");

        retryCount = 0;
        setLoading(false);

        timer = setTimeout(() => loadData(false), 60000);
     } catch (err) {
        if (!active) return;

        console.error("Census API error:", err);

        if (initial) {
          if (retryCount < maxRetries) {
            retryCount++;

            timer = setTimeout(() => {
              loadData(true);
            }, retryDelay);

            return;
          }

          setError("Unable to connect to the census backend.");
          setLoading(false);

        } else {
          setRefreshError("Unable to refresh Census 2027 data.");

          timer = setTimeout(() => loadData(false), 60000);
        }
      }
    }

    loadData();

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [reloadKey]);

  // Organize backend data for existing dashboard pages
  const {
    regions,
    overviewData,
    statesData,
    districtsData,
    religionData,
    casteData,
    educationData,
  } = useMemo(() => {
    const mapData = (key) =>
      Object.fromEntries(
        Object.entries(dashboards).map(([year, data]) => [
          year,
          data[key],
        ])
      );

    return {
      regions: mapData("regions"),
      overviewData: mapData("overview"),
      statesData: mapData("states"),
      districtsData: mapData("districts"),
      religionData: mapData("religions"),
      casteData: mapData("castes"),

      educationData: Object.fromEntries(
        Object.entries(dashboards).map(([year, data]) => [
          year,
          {
            "All India": data.education.allIndia,
            states: data.education.states,
            districts: data.education.districts,
          },
        ])
      ),
    };
  }, [dashboards]);

  // Get districts across all census years
  const districtsForRegion = useCallback(
    (region) => {
      const names = new Map();

      Object.values(districtsData).forEach((yearData) => {
        (yearData[region] || []).forEach((district) => {
          names.set(district.name, {
            name: district.name,
            currentName: district.currentName,
          });
        });
      });

      return [...names.values()];
    },
    [districtsData]
  );

  const changeRegion = useCallback((region) => {
    setSelectedRegion(region);
    setSelectedDistrict("");
  }, []);

  function changeYear(newYear) {
    setYear(newYear);

    if (
      selectedRegion !== "All India" &&
      !regions[newYear]?.includes(selectedRegion)
    ) {
      changeRegion("All India");
    }
  }

  function retry() {
    setReloadKey((previous) => previous + 1);
  }

  return (
    <CensusContext.Provider
      value={{
        year,
        changeYear,
        selectedRegion,
        changeRegion,
        selectedDistrict,
        setSelectedDistrict,
        search,
        setSearch,
        censusYears,

        dashboards,
        regions,
        overviewData,
        statesData,
        districtsData,
        religionData,
        casteData,
        educationData,
        districtsForRegion,
        trackerData,
        monitorStatus,

        loading,
        error,
        refreshError,
        retry,
      }}
    >
      {children}
    </CensusContext.Provider>
  );
}

export default CensusProvider;