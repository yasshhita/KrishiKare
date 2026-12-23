import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import Loading from './components/Loading.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Cart from './pages/Cart.jsx';
import Equipment from './pages/Equipment.jsx';
import EquipmentDetail from './pages/EquipmentDetail.jsx';
import Home from './pages/Home.jsx';
import Insurance from './pages/Insurance.jsx';
import Login from './pages/Login.jsx';
import Market from './pages/Market.jsx';
import NotFound from './pages/NotFound.jsx';
import Orders from './pages/Orders.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Register from './pages/Register.jsx';

// Downloaded only when someone opens them, which keeps the first page light.
const FarmArea = lazy(() => import('./pages/farm/FarmArea.jsx'));
const AdminArea = lazy(() => import('./pages/admin/AdminArea.jsx'));

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0); // start each new page at the top
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#content">Skip to content</a>
      <Header />
      <main id="content">
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/market" element={<Market />} />
              <Route path="/market/:id" element={<ProductDetail />} />
              <Route path="/equipment" element={<Equipment />} />
              <Route path="/equipment/:id" element={<EquipmentDetail />} />
              <Route path="/insurance" element={<Insurance />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/orders" element={<ProtectedRoute role="buyer"><Orders /></ProtectedRoute>} />
              <Route path="/farm" element={<Navigate to="/farm/overview" replace />} />
              <Route path="/farm/*" element={<ProtectedRoute role="farmer"><FarmArea /></ProtectedRoute>} />
              <Route path="/admin" element={<Navigate to="/admin/overview" replace />} />
              <Route path="/admin/*" element={<ProtectedRoute role="admin"><AdminArea /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </>
  );
}
