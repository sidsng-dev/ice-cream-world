import { Routes, Route } from "react-router-dom";

import Layout from "../components/layout/Layout";

import Home from "../pages/Home";
import Menu from "../pages/Menu";
import ProductDetails from "../pages/ProductDetails";
import Cart from "../pages/Cart";
import Login from "../pages/Login";
import Register from "../pages/Register";
import About from "../pages/About";
import Build from "../pages/Build";
import Drops from "../pages/Drops";
import Pairings from "../pages/Pairings";
import Gift from "../pages/Gift";
import Club from "../pages/Club";
import Events from "../pages/Events";
import Counter from "../pages/Counter";
import Admin from "../pages/Admin";

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />

        <Route path="/menu" element={<Menu />} />

        <Route
          path="/product/:id"
          element={<ProductDetails />}
        />

        <Route path="/cart" element={<Cart />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/about" element={<About />} />

        <Route path="/build" element={<Build />} />

        <Route path="/drops" element={<Drops />} />

        <Route path="/pairings" element={<Pairings />} />

        <Route path="/gift" element={<Gift />} />

        <Route path="/club" element={<Club />} />

        <Route path="/events" element={<Events />} />

        <Route path="/admin" element={<Admin />} />
      </Route>
      <Route path="/counter" element={<Counter />} />
    </Routes>
  );
};

export default AppRoutes;