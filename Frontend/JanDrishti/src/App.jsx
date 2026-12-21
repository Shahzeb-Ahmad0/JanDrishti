import { useState } from 'react'
import './App.css'
import { Route, Routes } from 'react-router-dom'
import DashboardLayout from './components/layout/DashboardLayout'
import Overview from "./pages/Overview";
import StatesDistricts from "./pages/StatesDistricts";
import StateDetails from "./pages/StateDetails";
import DistrictDetails from "./pages/DistrictDetails";
import Religion from "./pages/Religion";
import Caste from "./pages/Caste";
import Education from "./pages/Education";
import Compare from "./pages/Compare";
import HistoricalCensus from "./pages/HistoricalCensus";
import CensusTracker from "./pages/CensusTracker";
import NotFound from "./pages/NotFound";

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <Routes>

        <Route path="/" element={<DashboardLayout />}>

          <Route
            index
            element={<Overview />}
          />

          <Route
            path="states"
            element={<StatesDistricts />}
          />

          <Route
            path="states/:stateName"
            element={<StateDetails />}
          />

          <Route
            path="states/:stateName/:districtName"
            element={<DistrictDetails />}
          />

          <Route
            path="religion"
            element={<Religion />}
          />

         <Route
            path="caste"
            element={<Caste />}
          />

          <Route
            path="education"
            element={<Education />}
          />

          <Route
            path="compare"
            element={<Compare />}
          />

          <Route
            path="history"
            element={<HistoricalCensus />}
          />

          <Route
            path="tracker"
            element={<CensusTracker />}
          />

          <Route path="*" element={<NotFound />} />
        </Route>

      </Routes>
    </>
  )
}

export default App
