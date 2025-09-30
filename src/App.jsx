import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import RegisterForm from "./components/SignupForm";
import LoginForm from "./components/LoginForm";
import Navbar from "./components/NavBar";
import Dashboard from "./components/Dashboard";
import EditProduct from "./components/EditProduct";
import ProductDetails from "./components/ProductDetails";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginForm />} />
        <Route path="/register" element={<RegisterForm />} />
        <Route path="/navbar" element={<Navbar/>}/>
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/edit/:id" element={<EditProduct />} />
        <Route path="/products/:id" element={<ProductDetails />} />



      </Routes>
    </Router>
  );
}

export default App;
