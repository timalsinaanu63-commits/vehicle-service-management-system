const API_URL = "http://127.0.0.1:5001/api";

type LoginData = {
  email: string;
  password: string;
};

type RegisterData = {
  name: string;
  email: string;
  phone: string;
  password: string;
};

type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: "admin" | "staff" | "customer";
};

type AuthResponse = {
  success: boolean;
  message: string;
  user?: User;
};

// Login API
export const loginUser = async (
  data: LoginData
): Promise<AuthResponse> => {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return response.json();
};

// Customer Registration API
export const registerUser = async (
  data: RegisterData
): Promise<AuthResponse> => {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return response.json();
};

// Email Verification API
export const verifyEmail = async (
  token: string
): Promise<AuthResponse> => {
  const response = await fetch(
    `${API_URL}/verify-email?token=${encodeURIComponent(token)}`
  );

  return response.json();
};

// Forgot Password API
export const forgotPassword = async (
  email: string
): Promise<AuthResponse> => {
  const response = await fetch(`${API_URL}/forgot-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  return response.json();
};

// Reset Password API
export const resetPassword = async (
  token: string,
  password: string
): Promise<AuthResponse> => {
  const response = await fetch(`${API_URL}/reset-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ token, password }),
  });

  return response.json();
};
