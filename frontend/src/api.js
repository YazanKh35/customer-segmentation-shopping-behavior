import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getOverview = () =>
  API.get("/overview");

export const getMonthlyRevenue = () =>
  API.get("/monthly-revenue");

export const getSegments = () =>
  API.get("/segments");

export const getSegmentBehavior = () =>
  API.get("/segment-behavior");

export const getSegmentRevenue = () =>
  API.get("/segment-revenue");

export const getCountries = (limit = 10) =>
  API.get(`/countries?limit=${limit}`);

export const getTopCustomers = (limit = 10) =>
  API.get(`/top-customers?limit=${limit}`);

export const getCustomer = (customerId) =>
  API.get(`/customer/${customerId}`);

export const getRFMSummary = () =>
  API.get("/rfm-summary");

export const getProducts = (limit = 20) =>
  API.get(`/products?limit=${limit}`);

export default API;