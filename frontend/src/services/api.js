import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5001/api"
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("edubot_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const sendMessage = async (message, mode = "simple") => {
  const response = await API.post("/chat", {
    message,
    mode
  });
  return response.data;
};

export const API_BASE_URL = "http://localhost:5001/api";

export const registerStudent = async ({ name, username, email, phone, password }) => {
  const response = await API.post("/auth/register", {
    name,
    username,
    email,
    phone,
    password
  });
  return response.data;
};

export const loginStudent = async (identifier, password) => {
  const response = await API.post("/auth/login", { identifier, password });
  return response.data;
};

export const sendPhoneOtp = async (phone) => {
  const response = await API.post("/auth/phone/send-otp", { phone });
  return response.data;
};

export const verifyPhoneOtp = async (phone, otp) => {
  const response = await API.post("/auth/phone/verify-otp", { phone, otp });
  return response.data;
};

export const sendEmailOtp = async (email) => {
  const response = await API.post("/auth/email/send-otp", { email });
  return response.data;
};

export const verifyEmailOtp = async (email, otp) => {
  const response = await API.post("/auth/email/verify-otp", { email, otp });
  return response.data;
};

export const getProfile = async () => {
  const response = await API.get("/auth/me");
  return response.data;
};

export const generateNotes = async (topic, style = "concise") => {
  const response = await API.post("/notes/generate", { topic, style });
  return response.data;
};

export const generateQuiz = async (topic, difficulty = "medium", count = 5) => {
  const response = await API.post("/quiz/generate", { topic, difficulty, count });
  return response.data;
};

export default API;
