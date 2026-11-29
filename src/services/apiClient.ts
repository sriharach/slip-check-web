import axios from "axios";
export const apiClient = axios.create({
  baseURL: process.env.SLIP_VERIFY_ENDPOINT,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});
