import { Routes, Route } from "react-router-dom"
import Home from "./pages/Home"
import Login from "./pages/Login"
import Task from "./pages/Task"
import EditTask from "./pages/EditTask"
import NewTask from "./pages/NewTask"

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Home />} />
      <Route path="/task/:id" element={<Task />} />
      <Route path="/task/new" element={<NewTask />} />
      <Route path="/task/edit/:id" element={<EditTask />} />
      <Route path="*" element={<div>Not Found</div>} />
    </Routes>
  )
}

export default App
