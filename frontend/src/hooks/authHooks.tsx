import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import { loginUser, registerUser, API } from "../api/authApi";
import { useNavigate } from "react-router-dom";

// ================= LOGIN =================

export const useLogin = () => {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    reset({ login: "", password: "" });
  }, [reset]);

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    setError(false);

    try {
      const response = await loginUser({
        login: data.login,
        password: data.password,
      });

      const token = response.data?.token;

      if (token) {
        localStorage.setItem("token", token);

        API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      }

      toast.success("Logged in successfully");

      navigate("/");
    } catch (err: any) {
      setError(true);
      console.error("Login error:", err);
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return {
    register,
    handleSubmit,
    errors,
    onSubmit,
    isLoading,
    error,
  };
};

// ================= REGISTER =================

export const useRegister = () => {
  const navigate = useNavigate();

  const initialFormState = {
    username: "",
    email: "",
    full_name: "",
    password: "",
  };

  const [form, setForm] = useState(initialFormState);
  const [error, setError] = useState<any>({
    username: "",
    email: "",
    full_name: "",
    password: "",
    general: "",
  });

  useEffect(() => {
    setForm(initialFormState);
  }, []);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError((prev: any) => ({ ...prev, [name]: "", general: "" }));
  };

  const validate = () => {
    const newErrors: any = {};

    if (!form.username.trim()) {
      newErrors.username = "Username is required.";
    } else if (!/^[a-zA-Z0-9]+$/.test(form.username)) {
      newErrors.username = "Only letters and numbers allowed.";
    }

    if (!form.full_name.trim()) {
      newErrors.full_name = "Full name is required.";
    }

    if (!form.email.trim()) {
      newErrors.email = "Email is required.";
    }

    if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
    }

    return newErrors;
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setError((prev: any) => ({ ...prev, ...validationErrors }));
      return;
    }

    try {
      const response = await registerUser(form);
      const token = response.data?.token;

      if (token) {
        localStorage.setItem("token", token);

        API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      }

      toast.success("Registered successfully");

      navigate("/");
    } catch (err: any) {
      const serverErrors = err.response?.data?.errors || {};
      const generalError = err.response?.data?.message || err.message;

      setError((prev: any) => ({
        ...prev,
        ...serverErrors,
        general: Object.keys(serverErrors).length === 0 ? generalError : "",
      }));
    }
  };

  return {
    form,
    error,
    handleChange,
    handleSubmit,
  };
};
