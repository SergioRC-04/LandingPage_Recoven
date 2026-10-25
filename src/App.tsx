import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import WhatsAppButton from "./components/layout/WhatsAppButton";
import Home from "./pages/Home";
import Empresa from "./pages/Empresa";
import Servicios from "./pages/Servicios";
import { Route, Routes } from "react-router-dom";
import ScrollToHash from "./components/ScrollToHash";
import PqrsdfPage from "./pages/PqrsdfPage";

function App() {
  return (
    <div className="min-h-screen bg-white text-gray-800">
      <ScrollToHash />
      <Routes>
        {/* Rutas públicas */}
        <Route
          path="/"
          element={
            <>
              <Header />
              <Home />
              <Footer />
              <WhatsAppButton />
            </>
          }
        />
        <Route
          path="/empresa"
          element={
            <>
              <Header />
              <Empresa />
              <Footer />
              <WhatsAppButton />
            </>
          }
        />
        <Route
          path="/servicios"
          element={
            <>
              <Header />
              <Servicios />
              <Footer />
              <WhatsAppButton />
            </>
          }
        />
        <Route
          path="/soporte"
          element={
            <>
              <Header />
              <PqrsdfPage />
              <Footer />
              <WhatsAppButton />
            </>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
