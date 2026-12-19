import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const isAuthPublicRoute =
    config.url?.includes("/api/auth/login/") ||
    config.url?.includes("/api/auth/register/") ||
    config.url?.includes("/api/auth/token/refresh/");

  if (!isAuthPublicRoute) {
    const token =
      localStorage.getItem("accessToken") ||
      localStorage.getItem("access_token") ||
      localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

// Authentication APIs
export const authApi = {
  register: (payload) => api.post("/api/auth/register/", payload),

  login: (payload) => api.post("/api/auth/login/", payload),

  getMe: () => api.get("/api/auth/me/"),

  refreshToken: (refreshToken) =>
    api.post("/api/auth/token/refresh/", {
      refresh: refreshToken,
    }),

  logout: (refreshToken) =>
    api.post("/api/auth/logout/", {
      refresh: refreshToken,
    }),
};

// Admin APIs
export const adminApi = {
  getPendingSummary: () => api.get("/api/auth/pending-summary/"),

  getPendingUsers: (params = {}) =>
    api.get("/api/auth/users/pending/", { params }),

  approveUser: (userId, payload = {}) =>
    api.post(`/api/auth/users/${userId}/approve/`, payload),

  decideUser: (userId, payload) =>
    api.post(`/api/auth/users/${userId}/decision/`, payload),

  getParentStudentLinks: (params = {}) =>
    api.get("/api/auth/parent-student-links/", { params }),

  createParentStudentLink: (payload) =>
    api.post("/api/auth/parent-student-links/", payload),

  updateParentStudentLink: (linkId, payload) =>
    api.patch(`/api/auth/parent-student-links/${linkId}/`, payload),

  deleteParentStudentLink: (linkId) =>
    api.delete(`/api/auth/parent-student-links/${linkId}/`),
};

// Attendance APIs
export const getAttendanceRecords = (params = {}) =>
  api.get("/api/feature/attendance/", { params });

export const createAttendanceRecord = (payload) =>
  api.post("/api/feature/attendance/", payload);

// Marks APIs
export const getMarksRecords = (params = {}) =>
  api.get("/api/feature/marks/", { params });

export const createMarksRecord = (payload) =>
  api.post("/api/feature/marks/", payload);

export const getPrivateMarks = (params = {}) =>
  api.get("/api/feature/marks/private/", { params });

export const getStudentGpa = (studentId) =>
  api.get(`/api/feature/marks/student/${studentId}/gpa/`);

export const downloadMarksheetPdf = (studentId) =>
  api.get(`/api/feature/marks/student/${studentId}/pdf/`, {
    responseType: "blob",
  });

export const publishMarksRecord = (id) =>
  api.patch(`/api/feature/marks/${id}/publish/`, {
    published: true,
  });

export const unpublishMarksRecord = (id) =>
  api.patch(`/api/feature/marks/${id}/publish/`, {
    published: false,
  });

// Notice APIs
export const getNoticeItems = (params = {}) =>
  api.get("/api/feature/notices/", { params });

export const createNoticeItem = (payload) =>
  api.post("/api/feature/notices/", payload);

export const selectAllNotices = (selectAll = true) =>
  api.post("/api/feature/notices/select-all/", {
    select_all: selectAll,
  });

export const toggleNoticeTick = (id, isSelected) =>
  api.post(`/api/feature/notices/${id}/tick/`, {
    is_selected: isSelected,
  });

// Leave APIs
export const getLeaveRequests = (params = {}) =>
  api.get("/api/feature/leaves/", { params });

export const createLeaveRequest = (payload) =>
  api.post("/api/feature/leaves/", payload);

export const updateLeaveStatus = (id, statusValue) =>
  api.post(`/api/feature/leaves/${id}/approve/`, {
    status: statusValue,
  });

// Fees APIs
export const getFeeRecords = (params = {}) =>
  api.get("/api/feature/fees/", { params });

export const createFeeRecord = (payload) =>
  api.post("/api/feature/fees/", payload);

export default api;