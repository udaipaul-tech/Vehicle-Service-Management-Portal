import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import PublicLayout from './components/PublicLayout';
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import BookingsList from './components/BookingsList';

// Public
import Home from './pages/public/Home';
import About from './pages/public/About';
import ServicesPage from './pages/public/Services';
import Contact from './pages/public/Contact';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import { ForgotPassword, ResetPassword } from './pages/public/PasswordReset';

// Shared
import Profile from './pages/shared/Profile';

// Customer
import CustomerDashboard from './pages/customer/Dashboard';
import Vehicles from './pages/customer/Vehicles';
import BookService from './pages/customer/BookService';
import CustomerBookingDetail from './pages/customer/BookingDetail';
import { InvoicesList, InvoiceDetail } from './pages/customer/Invoices';

// Mechanic
import MechanicDashboard from './pages/mechanic/Dashboard';
import JobDetail from './pages/mechanic/JobDetail';

// Admin
import AdminDashboard from './pages/admin/Dashboard';
import AdminBookingDetail from './pages/admin/BookingDetail';
import { AdminCustomers, AdminCustomerDetail } from './pages/admin/Customers';
import AdminMechanics from './pages/admin/Mechanics';
import AdminVehicles from './pages/admin/Vehicles';

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <ToastProvider>
        <Routes>
          {/* Public website */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Route>

          {/* Customer portal */}
          <Route element={<ProtectedRoute roles={['customer']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/customer" element={<CustomerDashboard />} />
              <Route path="/customer/vehicles" element={<Vehicles />} />
              <Route path="/customer/book" element={<BookService />} />
              <Route path="/customer/bookings" element={<BookingsList basePath="/customer/bookings" title="My Bookings" showMechanic />} />
              <Route path="/customer/bookings/:id" element={<CustomerBookingDetail />} />
              <Route path="/customer/invoices" element={<InvoicesList base="/customer/invoices" />} />
              <Route path="/customer/invoices/:id" element={<InvoiceDetail allowPay />} />
              <Route path="/customer/profile" element={<Profile />} />
            </Route>
          </Route>

          {/* Mechanic portal */}
          <Route element={<ProtectedRoute roles={['mechanic']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/mechanic" element={<MechanicDashboard />} />
              <Route path="/mechanic/jobs" element={<BookingsList basePath="/mechanic/jobs" title="My Jobs" showCustomer />} />
              <Route path="/mechanic/jobs/:id" element={<JobDetail />} />
              <Route path="/mechanic/profile" element={<Profile />} />
            </Route>
          </Route>

          {/* Admin portal */}
          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/bookings" element={<BookingsList basePath="/admin/bookings" title="Service Bookings" showCustomer showMechanic />} />
              <Route path="/admin/bookings/:id" element={<AdminBookingDetail />} />
              <Route path="/admin/customers" element={<AdminCustomers />} />
              <Route path="/admin/customers/:id" element={<AdminCustomerDetail />} />
              <Route path="/admin/mechanics" element={<AdminMechanics />} />
              <Route path="/admin/vehicles" element={<AdminVehicles />} />
              <Route path="/admin/invoices" element={<InvoicesList base="/admin/invoices" showCustomer />} />
              <Route path="/admin/invoices/:id" element={<InvoiceDetail allowPay={false} />} />
              <Route path="/admin/profile" element={<Profile />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
