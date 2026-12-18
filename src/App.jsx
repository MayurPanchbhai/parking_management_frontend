/** @format */

import { BrowserRouter, Route, Routes } from "react-router";

import { Login } from "./pages/Login";
import { Signup } from "./pages/Signup";
import NotFound from "./pages/Notfound";
import { Home } from "./pages/Home";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/" element={<Home />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
