import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function NotFound() {
  return <div className="wrap page"><EmptyState title="There is no page here"><Button to="/">Go to the home page</Button></EmptyState></div>;
}
