import axios from "axios";

// Base URL untuk semua API calls
// Semua request akan start dengan http://localhost:8000
const API = axios.create({
  baseURL: "http://localhost:8000",
});


API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// AUTH
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);

// PROJECTS
export const getProjects = () => API.get("/projects/");
export const getProject = (id) => API.get(`/projects/${id}`);
export const createProject = (data) => API.post("/projects/", data);
export const updateProject = (id, data) => API.put(`/projects/${id}`, data);
export const deleteProject = (id) => API.delete(`/projects/${id}`);