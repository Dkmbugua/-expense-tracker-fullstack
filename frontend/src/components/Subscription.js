import React, { useEffect, useState, useCallback } from "react";
import { fetchSubscriptions, createSubscription, removeSubscription } from "../api/api";
import "./Subscription.css";

const Subscription = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [billingCycle, setBillingCycle] = useState("Monthly");
  const [token] = useState(localStorage.getItem("token")); // ✅ Removed `setToken`

  const loadSubscriptions = useCallback(async () => {
    if (!token) {
      console.error("Token is missing. Please log in again.");
      return;
    }
    try {
      const data = await fetchSubscriptions(token);
      setSubscriptions(data);
    } catch (error) {
      console.error("Failed to fetch subscriptions:", error.message);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      loadSubscriptions();
    }
  }, [token, loadSubscriptions]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      console.error("Token is missing. Please log in again.");
      return;
    }
    try {
      await createSubscription({ name, amount, billing_cycle: billingCycle }, token);
      setName("");
      setAmount("");
      setBillingCycle("Monthly");
      loadSubscriptions();
    } catch (error) {
      console.error("Failed to create subscription:", error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!token) {
      console.error("Token is missing. Please log in again.");
      return;
    }
    try {
      await removeSubscription(id, token);
      loadSubscriptions();
    } catch (error) {
      console.error("Failed to delete subscription:", error.message);
    }
  };

  return (
    <div className="subscription-container">
      <h2>Subscriptions</h2>
      <form className="subscription-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Subscription Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Amount (KSH)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <select value={billingCycle} onChange={(e) => setBillingCycle(e.target.value.toLowerCase())} required>
          <option value="monthly">Monthly</option>
          <option value="daily">Daily</option>
          <option value="hourly">Hourly</option>
          <option value="minutely">Minutely</option>
       </select>

        <button type="submit">Add Subscription</button>
      </form>

      <ul className="subscription-list">
        {subscriptions.map((sub) => (
          <li key={sub.id}>
            <span>{sub.name} - {sub.amount} KSH - {sub.billing_cycle}</span>
            <button className="delete-btn" onClick={() => handleDelete(sub.id)}>❌</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Subscription;
