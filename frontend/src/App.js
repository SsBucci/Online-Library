import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import Reader from './components/Reader';


function App() {
  return (
    <Router>
      <header>Online Library</header>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/read/:id" element={<Reader />} />
      </Routes>
    </Router>
  );
}

export default App;