import { BrowserRouter, Route, Routes } from "react-router-dom"
import { Homepage } from './pages/HomePage';
import { ChatPage } from './pages/ChatPage';

const App = () => {
  return (
    <div className="app">
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Homepage />} />
          <Route path='/chat' element={<ChatPage />} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App;