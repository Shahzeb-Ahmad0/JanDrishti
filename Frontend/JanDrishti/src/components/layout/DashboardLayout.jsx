import { useContext, useEffect } from "react";
import { Outlet, useMatch } from "react-router-dom";
import ServerNotice from "../common/ServerNotice";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";

import { CensusContext } from "../../context/CensusContext";
import NotFound from "../../pages/NotFound";

function DashboardLayout() {
  const {
    year,
    setSearch,
    changeRegion,
    setSelectedDistrict,
    regions,
    districtsForRegion,
    loading,
    error,
    refreshError,
    retry,
  } = useContext(CensusContext);

  const stateMatch = useMatch("/states/:stateName");

  const districtMatch = useMatch(
    "/states/:stateName/:districtName"
  );

  const stateName =
    districtMatch?.params.stateName ||
    stateMatch?.params.stateName;

  const districtName = districtMatch?.params.districtName;

  const isDirectory = Boolean(useMatch("/states"));
  const isOverview = Boolean(useMatch("/"));

  const knownState = Object.values(regions).some(
    (list) => list.includes(stateName)
  );

  const stateAvailable =
    regions[year]?.includes(stateName) ?? false;

  const district =
    districtName && knownState
      ? districtsForRegion(stateName).find(
          (item) =>
            item.name === districtName ||
            item.currentName === districtName
        )
      : null;

  const invalidLocation = Boolean(
    (stateName && !knownState) ||
    (districtName && !district)
  );

  const canonicalDistrict = district?.name ?? "";

  useEffect(() => {
    if (loading || error || invalidLocation) return;

    if (isDirectory) {
      changeRegion("All India");
      setSearch("");
    } else if (isOverview) {
      setSelectedDistrict("");
    } else if (stateName && stateAvailable) {
      changeRegion(stateName);
      setSelectedDistrict(canonicalDistrict);
    }
  }, [
    isDirectory,
    isOverview,
    invalidLocation,
    loading,
    error,
    year,
    stateName,
    stateAvailable,
    canonicalDistrict,
    changeRegion,
    setSelectedDistrict,
    setSearch,
  ]);

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-950">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar />

        <main className="flex-1 p-4 md:p-6 lg:p-8">

          {refreshError && !loading && !error && (
            <div className="mb-4 rounded-xl border border-orange-200
              bg-orange-50 p-4 text-sm text-orange-700
              dark:border-orange-800 dark:bg-orange-950
              dark:text-orange-300">
              {refreshError} Showing previously fetched data.
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center
              justify-center gap-4 py-32">

              <div className="h-12 w-12 animate-spin
                rounded-full border-4 border-gray-200
                border-t-teal-700" />

              <p className="text-sm font-medium text-gray-600
                dark:text-gray-300">
                Loading census data...
              </p>

            </div>
          ) : error ? (
            <div className="flex flex-col items-center
              justify-center gap-4 rounded-2xl border
              border-gray-200 bg-white px-6 py-24
              text-center dark:border-gray-700 dark:bg-gray-800">

              <h2 className="text-2xl font-bold text-gray-900
                dark:text-white">
                Connection Error
              </h2>

              <p className="text-gray-500 dark:text-gray-400">
                {error}
              </p>

              <button
                onClick={retry}
                className="cursor-pointer rounded-xl
                  bg-[#075E59] px-6 py-3 text-white
                  hover:bg-teal-800"
              >
                Try Again
              </button>

            </div>
          ) : invalidLocation ? (
            <NotFound />
          ) : (
            <Outlet />
          )}

        </main>

        <Footer />
      </div>

      <ServerNotice loading={loading} />
      
    </div>
  );
}

export default DashboardLayout;