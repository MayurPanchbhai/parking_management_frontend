/** @format */

import axiosClient from "./axiosClient";

export async function getParking() {
  const response = await axiosClient.get("/book/");
  return response.data?.data || response.data;
}
