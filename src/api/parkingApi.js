/** @format */

import axiosClient from "./axiosClient";

export function getParking() {
  return axiosClient.get("/book/").then((res) => res.data);
}

export function lockParkingSlot(slotId) {
  return axiosClient.post("/book/lock", { slotId }).then((res) => res.data);
}

export function bookParkingSlot({ slotId, vehicleNumber, vehicalNumber }) {
  return axiosClient
    .post("/book/", { slotId, vehicleNumber: vehicleNumber || vehicalNumber })
    .then((res) => res.data);
}

export function getCheckoutBill(slotId) {
  return axiosClient
    .post("/book/checkout-preview", { slotId })
    .then((res) => res.data);
}

export function releaseParkingSlot({
  slotId,
  paymentConfirmed = true,
  paymentMethod = "simulated_card",
}) {
  return axiosClient
    .post("/book/release", { slotId, paymentConfirmed, paymentMethod })
    .then((res) => res.data);
}
