import { Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "../pages/auth/LoginPage";

import DashboardPage from "../pages/admin/DashboardPage";

import CategoriesPage from "../pages/admin/CategoriesPage";

import AddCategoryPage from "../pages/admin/AddCategoryPage";

import ProductsPage from "../pages/admin/ProductsPage";

import AddProductPage from "../pages/admin/AddProductPage";

import ProductImagesPage from "../pages/admin/ProductImagesPage";

import OrdersPage from "../pages/admin/OrdersPage";

import OrderDetailsPage from "../pages/admin/OrderDetailsPage";

import AdminLayout from "../components/admin/AdminLayout";

import ProtectedRoute from "./ProtectedRoute";

import AdminRoute from "./AdminRoute";

function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route path="/login" element={<LoginPage />} />


      <Route element={<ProtectedRoute />}>
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />

            <Route path="/categories" element={<CategoriesPage />} />

            <Route path="/categories/new" element={<AddCategoryPage />} />

            <Route path="/products" element={<ProductsPage />} />

            <Route path="/products/new" element={<AddProductPage />} />

            <Route path="/products/:uuid/images" element={<ProductImagesPage />} />

            <Route path="/orders" element={<OrdersPage />} />

            <Route path="/orders/:uuid" element={<OrderDetailsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default AppRouter;
