import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "/api" : "http://localhost:5001/api");

const API = axios.create({
  baseURL: API_BASE_URL
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("edubot_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const sendMessage = async (payloadOrMessage, legacyMode = "learn") => {
  const payload =
    typeof payloadOrMessage === "string"
      ? { message: payloadOrMessage, mode: legacyMode }
      : payloadOrMessage;
  const response = await API.post("/chat", payload);
  return response.data;
};

export const getChatAnalytics = async () => {
  const response = await API.get("/chat/analytics");
  return response.data;
};

export const getChatSessions = async () => {
  const response = await API.get("/chat/sessions");
  return response.data;
};

export const getChatSessionMessages = async (sessionId) => {
  const response = await API.get(`/chat/sessions/${sessionId}`);
  return response.data;
};

export const deleteChatSession = async (sessionId) => {
  const response = await API.delete(`/chat/sessions/${sessionId}`);
  return response.data;
};

export const sendChatFeedback = async (positive) => {
  const response = await API.post("/chat/feedback", { positive });
  return response.data;
};

export const translateText = async (text, targetLanguage, extra = {}) => {
  const response = await API.post("/chat/translate", { text, targetLanguage, ...extra });
  return response.data;
};

export const updateLanguagePreference = async (preferred_language) => {
  const response = await API.patch("/auth/preferences", { preferred_language });
  return response.data;
};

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

export const generateNotes = async (topic, style = "concise", language = "english") => {
  const response = await API.post("/notes/generate", { topic, style, language });
  return response.data;
};

export const generateQuiz = async (topic, difficulty = "medium", count = 5, language = "english") => {
  const response = await API.post("/quiz/generate", { topic, difficulty, count, language });
  return response.data;
};

// AI Learning Memory & Smart Study Planner
export const addLearningHistory = async (payload) => {
  const response = await API.post("/learning-memory/history", payload);
  return response.data;
};

export const getLearningHistory = async (params = {}) => {
  const response = await API.get("/learning-memory/history", { params });
  return response.data;
};

export const getTopicPerformance = async () => {
  const response = await API.get("/learning-memory/performance");
  return response.data;
};

export const getWeakTopics = async () => {
  const response = await API.get("/learning-memory/weak-topics");
  return response.data;
};

export const getStudyTasks = async () => {
  const response = await API.get("/learning-memory/tasks");
  return response.data;
};

export const createStudyTask = async (payload) => {
  const response = await API.post("/learning-memory/tasks", payload);
  return response.data;
};

export const updateStudyTask = async (id, payload) => {
  const response = await API.patch(`/learning-memory/tasks/${id}`, payload);
  return response.data;
};

export const deleteStudyTask = async (id) => {
  const response = await API.delete(`/learning-memory/tasks/${id}`);
  return response.data;
};

export const getLearningAnalytics = async () => {
  const response = await API.get("/learning-memory/analytics");
  return response.data;
};

export const generateStudyRecommendations = async (payload = {}) => {
  const response = await API.post("/learning-memory/recommendations", payload);
  return response.data;
};

// IEEE Research Assistant
export const getIeeeOverview = async () => {
  const response = await API.get("/ieee/overview");
  return response.data;
};

export const searchIeeePapers = async (params) => {
  const response = await API.get("/ieee/search", { params });
  return response.data;
};

export const saveIeeePaper = async (paper) => {
  const response = await API.post("/ieee/save-paper", paper);
  return response.data;
};

export const deleteSavedIeeePaper = async (paperId) => {
  const response = await API.delete(`/ieee/saved-papers/${paperId}`);
  return response.data;
};

export const sendIeeeChat = async (payload) => {
  const response = await API.post("/ieee/chat", payload);
  return response.data;
};

export const clearIeeeChat = async () => {
  const response = await API.delete("/ieee/chat");
  return response.data;
};

export const summarizeIeeePdf = async (payload) => {
  const response = await API.post("/ieee/summarize", payload);
  return response.data;
};

export const generateIeeeCitation = async (payload) => {
  const response = await API.post("/ieee/citations", payload);
  return response.data;
};

export const compareIeeePapers = async (payload) => {
  const response = await API.post("/ieee/compare", payload);
  return response.data;
};

export const generateIeeeProjectIdeas = async (payload) => {
  const response = await API.post("/ieee/project-ideas", payload);
  return response.data;
};

export const generateIeeeReport = async (payload) => {
  const response = await API.post("/ieee/report", payload);
  return response.data;
};

export const findIeeeResearchGaps = async (payload) => {
  const response = await API.post("/ieee/research-gaps", payload);
  return response.data;
};

export default API;
