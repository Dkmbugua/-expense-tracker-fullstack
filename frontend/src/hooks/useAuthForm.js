import { useState } from "react";

const useAuthForm = (initialState = {}) => {
  const [formData, setFormData] = useState(initialState);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const showMessage = (text, type) => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 5000);
  };

  const resetForm = () => {
    setFormData(initialState);
    setMessage("");
    setMessageType("");
    setIsLoading(false);
  };

  return {
    formData,
    setFormData,
    message,
    messageType,
    isLoading,
    setIsLoading,
    handleInputChange,
    showMessage,
    resetForm
  };
};

export default useAuthForm;