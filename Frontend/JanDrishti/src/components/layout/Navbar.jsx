import { useState, useContext, useRef, useEffect } from "react";
import {
  Search,
  Moon,
  Sun,
  ChevronDown,
  MapPin,
  Building2,
  X,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { CensusContext } from "../../context/CensusContext";


function Navbar() {
  const [darkMode, setDarkMode] = useState(false);
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const {
  year,
  changeYear,
  changeRegion,
  setSelectedDistrict,
  setSearch,
  censusYears,
  regions,
  districtsData,
} = useContext(CensusContext);

  const navigate = useNavigate();
  const searchRef = useRef(null);

  // Toggle Theme
  function toggleTheme() {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark");
  }

  // Search States and Districts
  const searchQuery = query.trim().toLowerCase();

  const stateResults = (regions[year] || [])
    .filter((state) =>
      state.toLowerCase().includes(searchQuery)
    )
    .map((state) => ({
      name: state,
      type: "State / UT",
      stateName: state,
    }));

  const districtResults = Object.entries(
    districtsData[year] || {}
  ).flatMap(([stateName, districts]) =>
    districts
      .filter(
        (district) =>
          district.name.toLowerCase().includes(searchQuery) ||
          district.currentName?.toLowerCase().includes(searchQuery)
      )
      .map((district) => ({
        name: district.name,
        currentName: district.currentName,
        type: "District",
        stateName: stateName,
      }))
  );

  const searchResults = searchQuery
    ? [...stateResults, ...districtResults]
        .sort((a, b) => {
          const firstMatch =
            a.name.toLowerCase() === searchQuery ||
            a.currentName?.toLowerCase() === searchQuery;

          const secondMatch =
            b.name.toLowerCase() === searchQuery ||
            b.currentName?.toLowerCase() === searchQuery;

          return Number(secondMatch) - Number(firstMatch);
        })
        .slice(0, 8)
    : [];

  // Select Search Result
  function handleSelect(item) {
    changeRegion(item.stateName);
    setSearch("");

    if (item.type === "State / UT") {
      navigate(`/states/${encodeURIComponent(item.name)}`);
    } else {
      setSelectedDistrict(item.name);

      navigate(
        `/states/${encodeURIComponent(item.stateName)}/${encodeURIComponent(item.name)}`
      );
    }

    setQuery("");
    setShowSuggestions(false);
  }

  // Handle Enter Key
  function handleSearch(e) {
    e.preventDefault();

    if (!searchQuery) return;

    if (searchResults.length > 0) {
      handleSelect(searchResults[0]);
    } else {
      setShowSuggestions(true);
    }
  }

  // Clear Search
  function clearSearch() {
    setQuery("");
    setShowSuggestions(false);
  }

  // Close Suggestions on Outside Click
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header
      className="sticky top-0 z-20 flex min-h-20 flex-wrap
      items-center justify-between gap-4 border-b
      border-gray-200 bg-white px-4 py-4
      pl-16 lg:px-8 dark:border-gray-700 dark:bg-gray-900"
    >

      {/* Global Search */}
      <div
        ref={searchRef}
        className="relative w-full max-w-md sm:flex-1"
      >

        <form onSubmit={handleSearch} className="relative">

          <Search
            size={20}
            className="absolute left-4 top-1/2
            -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search states or districts"
            value={query}
            autoComplete="off"
            aria-label="Search states or districts"
            onChange={(e) => {
              setQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setShowSuggestions(false);
              }
            }}
            className="w-full rounded-xl border border-gray-300
            bg-gray-50 py-3 pl-12 pr-10 text-sm text-gray-800
            outline-none transition-all duration-200
            placeholder:text-gray-400
            focus:border-teal-600 focus:ring-2 focus:ring-teal-100
            dark:border-gray-600 dark:bg-gray-800
            dark:text-white dark:focus:ring-teal-900"
          />

          {query && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-4 top-1/2
              -translate-y-1/2 text-gray-400
              hover:text-gray-700 dark:hover:text-white"
            >
              <X size={18} />
            </button>
          )}

        </form>

        {/* Search Suggestions */}
        {showSuggestions && searchQuery && (
          <div
            className="absolute top-full z-50 mt-2
            max-h-80 w-full overflow-y-auto rounded-xl
            border border-gray-200 bg-white shadow-lg
            dark:border-gray-700 dark:bg-gray-800"
          >

            {searchResults.length > 0 ? (
              searchResults.map((item) => (
                <button
                  key={`${item.type}-${item.stateName}-${item.name}`}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className="flex w-full cursor-pointer
                  items-center gap-3 border-b border-gray-100
                  px-4 py-3 text-left transition-colors
                  last:border-0 hover:bg-teal-50
                  dark:border-gray-700 dark:hover:bg-gray-700"
                >

                  {/* Location Icon */}
                  <div className="rounded-lg bg-teal-50
                    p-2 text-teal-700 dark:bg-teal-950
                    dark:text-teal-400">

                    {item.type === "District" ? (
                      <MapPin size={19} />
                    ) : (
                      <Building2 size={19} />
                    )}

                  </div>

                  {/* Location Name */}
                  <div className="flex-1">

                    <p className="text-sm font-semibold
                      text-gray-800 dark:text-white">

                      {item.name}

                      {item.currentName && (
                        <span className="ml-1 text-xs
                          font-normal text-gray-500
                          dark:text-gray-400">
                          ({item.currentName})
                        </span>
                      )}

                    </p>

                    <p className="mt-1 text-xs
                      text-gray-500 dark:text-gray-400">

                      {item.type === "District"
                        ? `District · ${item.stateName}`
                        : "State / Union Territory"}

                    </p>

                  </div>

                </button>
              ))
            ) : (
              <div className="px-4 py-6 text-center">

                <p className="text-sm font-medium
                  text-gray-700 dark:text-gray-300">
                  No results found
                </p>

                <p className="mt-1 text-xs text-gray-500
                  dark:text-gray-400">
                  Try another location or census year.
                </p>

              </div>
            )}

          </div>
        )}

      </div>

      {/* Right Section */}
      <div className="ml-auto flex items-center gap-4">

        {/* Census Year Dropdown */}
        <div className="relative">

          <select
            value={year}
            onChange={(e) => {
              changeYear(e.target.value);
              clearSearch();
              setSearch("");
            }}
            aria-label="Select census year"
            className="cursor-pointer appearance-none
            rounded-xl border border-gray-300
            bg-white py-3 pl-4 pr-10
            text-sm font-semibold text-gray-800
            outline-none transition-all duration-200
            focus:border-teal-600
            dark:border-gray-600 dark:bg-gray-800
            dark:text-white"
          >
            {censusYears.map((item) => (
              <option key={item} value={item}>
                Census {item}
              </option>
            ))}
          </select>

          <ChevronDown
            size={18}
            className="pointer-events-none absolute
            right-3 top-1/2 -translate-y-1/2
            text-gray-600 dark:text-gray-300"
          />

        </div>

        {/* Dark Mode Toggle */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          className="rounded-full p-3 text-gray-700
          transition-colors duration-200
          hover:bg-gray-100 dark:text-white
          dark:hover:bg-gray-800"
        >
          {darkMode ? (
            <Sun size={23} className="text-yellow-400" />
          ) : (
            <Moon size={23} />
          )}
        </button>

      </div>

    </header>
  );
}

export default Navbar;