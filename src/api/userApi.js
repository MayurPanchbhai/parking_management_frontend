/** @format */

import axiosClient from "./axiosClient";

export async function getCurrentUser() {
  const response = await axiosClient.get("/user/");
  return response.data?.user ?? response.data;
}
