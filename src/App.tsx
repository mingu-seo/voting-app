import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { GlobalStyle } from './styles/GlobalStyle';
import InstructorCreatePage from './pages/InstructorCreatePage';
import InstructorResultsPage from './pages/InstructorResultsPage';
import StudentVotePage from './pages/StudentVotePage';
import StudentDonePage from './pages/StudentDonePage';

function App() {
  return (
    <Router>
      <GlobalStyle />
      <Routes>
        <Route path="/" element={<InstructorCreatePage />} />
        <Route path="/results" element={<InstructorResultsPage />} />
        <Route path="/vote" element={<StudentVotePage />} />
        <Route path="/vote/done" element={<StudentDonePage />} />
      </Routes>
    </Router>
  );
}

export default App;
