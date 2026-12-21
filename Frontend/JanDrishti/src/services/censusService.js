import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_CENSUS_API_URL,
  timeout: 120000,
});

export const getDashboard = async (year) => {
  const response = await api.get(`/${year}/dashboard`);
  return response.data;
};

export const getTracker = async (year = 2027) => {
  const response = await api.get(`/${year}/tracker`);
  return response.data;
};

export const getMonitorStatus = async () => {
  const response = await api.get("/monitor");
  return response.data;
};

export const getSources = async (year) => {
  const response = await api.get(`/${year}/sources`);
  return response.data;
};