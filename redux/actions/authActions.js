
import api from "../../utils/api";
import toast from "react-hot-toast";

import {
  LOGIN_REQUEST,
  LOGIN_SUCCESS,
  LOGIN_FAIL,

  REGISTER_REQUEST,
  REGISTER_SUCCESS,
  REGISTER_FAIL,

  LOAD_USER_REQUEST,
  LOAD_USER_SUCCESS,
  LOAD_USER_FAIL,

  FORGOT_PASSWORD_REQUEST,
  FORGOT_PASSWORD_SUCCESS,
  FORGOT_PASSWORD_FAIL,

  LOGOUT_SUCCESS,
  CLEAR_ERRORS,
} from "../constants/authConstants";

// ================= LOGIN =================

export const login = (loginData) => async (dispatch) => {
  try {
    dispatch({ type: LOGIN_REQUEST });

    const { data } = await api.post("/auth", {
      type: "login",
      loginId: loginData.loginId,
      password: loginData.password,
    });

    if (!data.success) {
      throw new Error(data.message || "Login failed");
    }

    dispatch({
      type: LOGIN_SUCCESS,
      payload: data.user,
    });

    toast.success(`Welcome ${data.user.name}!`);

  } catch (error) {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Login Failed";

    dispatch({
      type: LOGIN_FAIL,
      payload: message,
    });

    toast.error(message);
  }
};

// ================= REGISTER =================

export const register = (userData) => async (dispatch) => {
  try {
    dispatch({ type: REGISTER_REQUEST });

    const { data } = await api.post("/auth", {
      type: "register",
      name: userData.name,
      username: userData.username,
      phone: userData.phone,
      email: userData.email,
      password: userData.password,
    });

    if (!data.success) {
      throw new Error(data.message || "Registration failed");
    }

    dispatch({
      type: REGISTER_SUCCESS,
      payload: data.user,
    });

    toast.success("Registration successful");

  } catch (error) {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Registration Failed";

    dispatch({
      type: REGISTER_FAIL,
      payload: message,
    });

    toast.error(message);
  }
};

// ================= LOAD USER =================

export const loadUser = () => async (dispatch) => {
  try {
    dispatch({ type: LOAD_USER_REQUEST });

    const { data } = await api.get("/auth/me");

    dispatch({
      type: LOAD_USER_SUCCESS,
      payload: data.user,
    });

  } catch (error) {
    if (
      error.response?.status === 401 ||
      error.response?.status === 404
    ) {
      dispatch({ type: LOGOUT_SUCCESS });
    }

    dispatch({
      type: LOAD_USER_FAIL,
      payload:
        error.response?.data?.message ||
        "Unable to verify session",
    });
  }
};

// ================= LOGOUT =================

export const logout = () => async (dispatch) => {
  try {
    await api.post("/auth/logout");

    dispatch({ type: LOGOUT_SUCCESS });

    toast.success("Logged out successfully");

  } catch (error) {
    toast.error(
      error.response?.data?.message || "Logout failed"
    );
  }
};

// ================= FORGOT PASSWORD =================

export const forgotPassword = (email) => async (dispatch) => {
  try {
    dispatch({ type: FORGOT_PASSWORD_REQUEST });

    const { data } = await api.post("/auth/forgot-password", {
      email,
    });

    dispatch({
      type: FORGOT_PASSWORD_SUCCESS,
      payload: data.message,
    });

  } catch (error) {
    dispatch({
      type: FORGOT_PASSWORD_FAIL,
      payload:
        error.response?.data?.message ||
        "Failed to send reset link",
    });
  }
};

// ================= CLEAR ERRORS =================

export const clearErrors = () => (dispatch) => {
  dispatch({ type: CLEAR_ERRORS });
};