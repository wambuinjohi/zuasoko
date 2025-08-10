import React, { Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Layout Components
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import MobileBottomNav from "./components/layout/MobileBottomNav";
import ErrorBoundary from "./components/ErrorBoundary";

// Core pages that need immediate loading
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/auth/LoginPage";

// Lazy load all other pages for better code splitting
const MarketplacePage = React.lazy(() => import("./pages/marketplace/MarketplacePage"));
const ProductPage = React.lazy(() => import("./pages/marketplace/ProductPage"));
const CartPage = React.lazy(() => import("./pages/cart/CartPage"));
const CheckoutPage = React.lazy(() => import("./pages/checkout/CheckoutPage"));
const RegisterPage = React.lazy(() => import("./pages/auth/RegisterPage"));

// Dashboard Pages
const CustomerDashboard = React.lazy(() => import("./pages/customer/CustomerDashboard"));
const FarmerDashboard = React.lazy(() => import("./pages/farmer/FarmerDashboard"));
const AdminDashboard = React.lazy(() => import("./pages/admin/AdminDashboard"));
const DriverDashboard = React.lazy(() => import("./pages/driver/DriverDashboard"));

// Profile Pages
const ProfilePage = React.lazy(() => import("./pages/customer/ProfilePage"));
const OrderHistoryPage = React.lazy(() => import("./pages/customer/OrderHistoryPage"));

// Farmer Pages
const ConsignmentsPage = React.lazy(() => import("./pages/farmer/ConsignmentsPage"));
const WalletPage = React.lazy(() => import("./pages/farmer/WalletPage"));

// Admin Pages
const AnalyticsPage = React.lazy(() => import("./pages/admin/AnalyticsPage"));
const AdminSettingsPage = React.lazy(() => import("./pages/admin/AdminSettingsPage"));
const ConsignmentManagementPage = React.lazy(() => import("./pages/admin/ConsignmentManagementPage"));
const DriverManagementPage = React.lazy(() => import("./pages/admin/DriverManagementPage"));
const FarmerCategoriesPage = React.lazy(() => import("./pages/admin/FarmerCategoriesPage"));
const MarketplaceManagementPage = React.lazy(() => import("./pages/admin/MarketplaceManagementPage"));
const OrderAnalysisPage = React.lazy(() => import("./pages/admin/OrderAnalysisPage"));
const RegistrationFeesPage = React.lazy(() => import("./pages/admin/RegistrationFeesPage"));
const UserManagementPage = React.lazy(() => import("./pages/admin/UserManagementPage"));

// Driver Pages
const AssignmentsPage = React.lazy(() => import("./pages/driver/AssignmentsPage"));
const WarehousePage = React.lazy(() => import("./pages/driver/WarehousePage"));

// Other Pages
const ComingSoonPage = React.lazy(() => import("./pages/ComingSoonPage"));
const TestMpesaPage = React.lazy(() => import("./pages/TestMpesaPage"));

// Context Providers (using Zustand stores)
import { CartProvider } from "./contexts/CartContext";

// Protected Route Component
import ProtectedRoute from "./components/auth/ProtectedRoute";

function App() {
  return (
    <ErrorBoundary>
      <CartProvider>
        <Router>
            <div className="min-h-screen flex flex-col bg-gray-50">
              <Navbar />
              
              <main className="flex-grow">
                <Suspense fallback={
                  <div className="flex items-center justify-center min-h-[50vh]">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
                  </div>
                }>
                  <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/marketplace" element={<MarketplacePage />} />
                    <Route path="/marketplace/products/:productId" element={<ProductPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    
                    {/* Customer Routes */}
                    <Route
                      path="/customer/dashboard"
                      element={
                        <ProtectedRoute roles={["customer"]}>
                          <CustomerDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/customer/profile"
                      element={
                        <ProtectedRoute roles={["customer"]}>
                          <ProfilePage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/customer/orders"
                      element={
                        <ProtectedRoute roles={["customer"]}>
                          <OrderHistoryPage />
                        </ProtectedRoute>
                      }
                    />
                    
                    {/* Farmer Routes */}
                    <Route
                      path="/farmer/dashboard"
                      element={
                        <ProtectedRoute roles={["farmer"]}>
                          <FarmerDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/farmer/consignments"
                      element={
                        <ProtectedRoute roles={["farmer"]}>
                          <ConsignmentsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/farmer/wallet"
                      element={
                        <ProtectedRoute roles={["farmer"]}>
                          <WalletPage />
                        </ProtectedRoute>
                      }
                    />
                    
                    {/* Driver Routes */}
                    <Route
                      path="/driver/dashboard"
                      element={
                        <ProtectedRoute roles={["driver"]}>
                          <DriverDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/driver/assignments"
                      element={
                        <ProtectedRoute roles={["driver"]}>
                          <AssignmentsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/driver/warehouse"
                      element={
                        <ProtectedRoute roles={["driver"]}>
                          <WarehousePage />
                        </ProtectedRoute>
                      }
                    />
                    
                    {/* Admin Routes */}
                    <Route
                      path="/admin/dashboard"
                      element={
                        <ProtectedRoute roles={["admin"]}>
                          <AdminDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/analytics"
                      element={
                        <ProtectedRoute roles={["admin"]}>
                          <AnalyticsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/settings"
                      element={
                        <ProtectedRoute roles={["admin"]}>
                          <AdminSettingsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/users"
                      element={
                        <ProtectedRoute roles={["admin"]}>
                          <UserManagementPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/consignments"
                      element={
                        <ProtectedRoute roles={["admin"]}>
                          <ConsignmentManagementPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/drivers"
                      element={
                        <ProtectedRoute roles={["admin"]}>
                          <DriverManagementPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/categories"
                      element={
                        <ProtectedRoute roles={["admin"]}>
                          <FarmerCategoriesPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/marketplace"
                      element={
                        <ProtectedRoute roles={["admin"]}>
                          <MarketplaceManagementPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/orders"
                      element={
                        <ProtectedRoute roles={["admin"]}>
                          <OrderAnalysisPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/registration-fees"
                      element={
                        <ProtectedRoute roles={["admin"]}>
                          <RegistrationFeesPage />
                        </ProtectedRoute>
                      }
                    />
                    
                    {/* Development/Testing Routes */}
                    <Route path="/test-mpesa" element={<TestMpesaPage />} />
                    <Route path="/coming-soon" element={<ComingSoonPage />} />
                    
                    {/* Catch-all route */}
                    <Route path="*" element={<ComingSoonPage />} />
                  </Routes>
                </Suspense>
              </main>
              
              <Footer />
              <MobileBottomNav />

              {/* Toast Notifications */}
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: '#363636',
                    color: '#fff',
                  },
                  success: {
                    iconTheme: {
                      primary: '#10b981',
                      secondary: '#fff',
                    },
                  },
                  error: {
                    iconTheme: {
                      primary: '#ef4444',
                      secondary: '#fff',
                    },
                  },
                }}
              />
            </div>
          </Router>
        </CartProvider>
    </ErrorBoundary>
  );
}

export default App;
