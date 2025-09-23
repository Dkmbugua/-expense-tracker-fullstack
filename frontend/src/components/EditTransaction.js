import React, { useState } from "react";
import axios from "axios";
import "./EditTransaction.css"; // Ensure modal styling

const EditTransaction = ({ transaction, onClose, onTransactionUpdate }) => {
  const [category, setCategory] = useState(transaction.category);
  const [amount, setAmount] = useState(transaction.amount);
  const [description, setDescription] = useState(transaction.description);

  const handleUpdate = async () => {
    if (!category || !amount) {
      alert("Category and amount are required");
      return;
    }

    const token = localStorage.getItem("access_token");
    const updatedTransaction = { category, amount: parseFloat(amount), description };

    try {
      const endpoint = transaction.type === "expense" ? "expenses" : "income";

      const response = await axios.put(
        `http://127.0.0.1:5000/api/${endpoint}/${transaction.id}`,
        updatedTransaction,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log("Update response:", response.data);

      // Update transaction in Dashboard without refreshing
      onTransactionUpdate(transaction.id, updatedTransaction, transaction.type);
      onClose(); // Close modal
      alert("Transaction updated successfully!");
    } catch (error) {
      console.error("Error updating transaction:", error);
      alert("Failed to update transaction. Please try again.");
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Edit Transaction</h2>
        <label>Category:</label>
        <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} />
        <label>Amount:</label>
        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <label>Description:</label>
        <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} />
        <div className="modal-buttons">
          <button onClick={handleUpdate} className="update-btn">Update</button>
          <button onClick={onClose} className="close-btn">Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default EditTransaction;