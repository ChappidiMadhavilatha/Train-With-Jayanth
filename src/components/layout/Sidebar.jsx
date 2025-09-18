import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';
import trainWithJayanthLogo from '../../assets/train-with-jayanth-logo.png';

function BackButton() {
  const location = useLocation();
  const navigate = useNavigate();
  // Determine where to go back based on current path
  // If on a quiz results or take-quiz page, go to levels for that language
  // If on levels, go to quizzes list
  // If on quizzes list, go to student home
  let to = null;
  let label = 'Back';
  if (/^\/student\/quiz-results\//.test(location.pathname) || /^\/student\/take-quiz\//.test(location.pathname)) {
    // Try to extract language from URL or state
    let language = null;
    if (location.state && location.state.language) {
      language = location.state.language;
    } else {
      // Try to parse from referrer or fallback
      // Not always possible, so fallback to quizzes
    }
    to = language ? `/student/quizzes/${language}` : '/student/quizzes';
    label = 'Back to Levels';
  } else if (/^\/student\/quizzes\//.test(location.pathname)) {
    to = '/student/quizzes';
    label = 'Back to Quizzes';
  } else if (location.pathname === '/student/quizzes') {
    to = '/student/dashboard';
    label = 'Back to Dashboard';
  }
  if (!to) return null;
  return (
    <button
      className="w-full flex items-center px-6 py-3 text-primary-100 hover:bg-primary-800 transition-colors"
      style={{ marginTop: 12, border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' }}
      onClick={() => navigate(to)}
    >
      <ArrowLeftOutlined style={{ marginRight: 8 }} />
      <span className="font-secondary">{label}</span>
    </button>
  );
}

export default function Sidebar() {
  return (
    <aside className="w-64 bg-background-dark border-r border-primary-800">
      <div className="p-6">
        <NavLink to="/" className="no-underline">
          <img src={trainWithJayanthLogo} alt="Train with Jayanth Logo" className="w-full h-auto" />
        </NavLink>
      </div>
  <BackButton />
      <nav className="mt-6">
        <NavLink
          to="/student/assignments"
          className={({ isActive }) =>
            `flex items-center px-6 py-3 text-primary-100 hover:bg-primary-800 transition-colors ${
              isActive ? 'bg-primary-800' : ''
            }`
          }
        >
          <span className="font-secondary">Assignments</span>
        </NavLink>
        {/* Add more navigation links as needed */}
      </nav>
    </aside>
  );
}
