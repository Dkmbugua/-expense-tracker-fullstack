import axios from "axios";

const API_URL = "http://127.0.0.1:5000/api/auth";

export const register = async (username, password) => {
  return axios.post(`${API_URL}/register`, { username, password });
};

export const login = async (username, password) => {
  const response = await axios.post(`${API_URL}/login`, { username, password });

  if (response.data.access_token) {
    localStorage.setItem("user", JSON.stringify(response.data));
  }

  return response.data;
};

export const logout = async () => {
  const token = JSON.parse(localStorage.getItem("user"))?.access_token;
  if (token) {
    await axios.post(`${API_URL}/logout`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    localStorage.removeItem("user");
  }
};
