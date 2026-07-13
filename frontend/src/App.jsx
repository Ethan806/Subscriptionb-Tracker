import { BrowserRouter, Routes, Route } from "react-router-dom";


import Home from "./home.jsx";
import Login from './login.jsx'
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route path="/home" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
