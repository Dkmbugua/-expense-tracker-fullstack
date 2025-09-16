import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:5000/api";

/** ✅ Modern Register User */
export const registerUser = async (username, email, password) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/register`, { 
      username, 
      email, 
      password 
    });
    return { success: true, data: response.data };
  } catch (error) {
    const errorMessage = error.response?.data?.error || "Registration failed";
    console.error("Registration failed:", errorMessage);
    return { success: false, error: errorMessage };
  }
};

/** ✅ Modern Login User */
export const loginUser = async (username, password) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, { 
      username, 
      password 
    });

    if (response.data && response.data.success && response.data.access_token) {
      // Store tokens
      localStorage.setItem("access_token", response.data.access_token);
      localStorage.setItem("refresh_token", response.data.refresh_token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      
      // Set default Authorization header for future requests
      axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.access_token}`;
      
      return { success: true, data: response.data };
    } else {
      throw new Error("Invalid response from server");
    }
  } catch (error) {
    const errorMessage = error.response?.data?.error || "Login failed";
    console.error("Login failed:", errorMessage);
    return { success: false, error: errorMessage };
  }
};

/** ✅ Fetch Expenses */
export const fetchExpenses = async () => {
  try {
    const token = localStorage.getItem("access_token");
    console.log("Fetching expenses with token:", token ? "present" : "missing");
    console.log("Token value:", token ? token.substring(0, 20) + "..." : "null");
    
    const response = await axios.get(`${API_BASE_URL}/expenses`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching expenses", error.response?.data || error.message);
    console.error("Full error response:", error.response);
    return [];
  }
};

/** ✅ Add Expense */
export const addExpense = async (expense) => {
  try {
    const token = localStorage.getItem("access_token");
    console.log("Adding expense with token:", token ? "present" : "missing");
    console.log("Expense data:", expense);
    
    const response = await axios.post(`${API_BASE_URL}/expenses`, expense, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error("Error adding expense", error.response?.data || error.message);
    console.error("Full error response:", error.response);
    console.error("Status:", error.response?.status);
    return null;
  }
};

/** ✅ Delete Expense */
export const deleteExpense = async (expenseId) => {
  try {
    const token = localStorage.getItem("access_token");
    await axios.delete(`${API_BASE_URL}/expenses/${expenseId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return true;
  } catch (error) {
    console.error("Error deleting expense", error.response?.data || error.message);
    return false;
  }
};

/** ✅ Fetch Income */
export const fetchIncome = async () => {
  try {
    const token = localStorage.getItem("access_token");
    console.log("Fetching income with token:", token ? "present" : "missing");
    
    const response = await axios.get(`${API_BASE_URL}/income`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching income", error.response?.data || error.message);
    return [];
  }
};

/** ✅ Add Income */
export const addIncome = async (income) => {
  try {
    const token = localStorage.getItem("access_token");
    console.log("Adding income with token:", token ? "present" : "missing");
    
    const response = await axios.post(`${API_BASE_URL}/income`, income, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error("Error adding income", error.response?.data || error.message);
    return null;
  }
};

/** ✅ Delete Income */
export const deleteIncome = async (incomeId) => {
  try {
    const token = localStorage.getItem("access_token");
    await axios.delete(`${API_BASE_URL}/income/${incomeId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return true;
  } catch (error) {
    console.error("Error deleting income", error.response?.data || error.message);
    return false;
  }
};

/** ✅ Fetch Subscriptions */
export const fetchSubscriptions = async () => {
  try {
    const token = localStorage.getItem("access_token");
    const response = await axios.get(`${API_BASE_URL}/subscriptions`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching subscriptions", error.response?.data || error.message);
    return [];
  }
};

/** ✅ Create Subscription */
export const createSubscription = async (subscriptionData) => {
  try {
    const token = localStorage.getItem("access_token");
    const requestBody = {
      name: subscriptionData.name,
      amount: Number(subscriptionData.amount),
      billing_cycle: subscriptionData.billing_cycle,
    };

    console.log("📤 Final Subscription Request:", requestBody);

    const response = await axios.post(`${API_BASE_URL}/subscriptions`, requestBody, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log("✅ Subscription Created:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Error creating subscription:", error.response?.data || error.message);
    throw error;
  }
};




/** ✅ Delete Subscription */
export const removeSubscription = async (subscriptionId) => {
  try {
    const token = localStorage.getItem("access_token");
    await axios.delete(`${API_BASE_URL}/subscriptions/${subscriptionId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return true;
  } catch (error) {
    console.error("Error deleting subscription", error.response?.data || error.message);
    return false;
  }
};

/** ✅ Password Reset Request */
export const requestPasswordReset = async (email) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/password-reset-request`, { 
      email 
    });
    return { success: true, data: response.data };
  } catch (error) {
    const errorMessage = error.response?.data?.error || "Password reset request failed";
    console.error("Password reset request failed:", errorMessage);
    return { success: false, error: errorMessage };
  }
};

/** ✅ Password Reset Confirmation */
export const confirmPasswordReset = async (token, password) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/password-reset-confirm`, { 
      token, 
      password 
    });
    return { success: true, data: response.data };
  } catch (error) {
    const errorMessage = error.response?.data?.error || "Password reset failed";
    console.error("Password reset failed:", errorMessage);
    return { success: false, error: errorMessage };
  }
};
