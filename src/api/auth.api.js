/** @format */

import axiosClient from "./axios";

export const signupUser = async (payload) => {
  const response = await axiosClient.post("/user/signup", payload);
  return response.data;
};

export const loginUser = async (payload) => {
  const response = await axiosClient.post("/user/login", payload);
  return response.data;
};
