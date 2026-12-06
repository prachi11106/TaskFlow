
import axios from "axios";

const API = axios.create({
  baseURL: "https://taskflow-q2kt.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT token to API requests
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("taskflowToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default API;
