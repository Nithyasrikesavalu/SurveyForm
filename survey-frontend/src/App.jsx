import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./component/Navbar";
import Survey from "./component/Survey";
import Dashboard from "./component/Dashboard";


function App() {
  return (
    <>
    
      <Navbar/>
      <Routes>
        <Route path="/" element={<Survey />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
  
    
    </>
   
  );
}

export default App;
