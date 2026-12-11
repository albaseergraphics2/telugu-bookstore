"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { loadUser } from "../redux/actions/authActions";

export default function AuthInitializer({ children }) {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(loadUser());
  }, [dispatch]);

  return children;
}