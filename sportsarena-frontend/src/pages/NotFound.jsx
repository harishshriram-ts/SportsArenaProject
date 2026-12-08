import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import { SearchX } from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="container page">
      <EmptyState
        icon={SearchX}
        title="This page is out of play"
        message="The link may be broken, or the page may have moved."
        action={<Link to="/" className="btn btn-primary">Back to home</Link>}
      />
    </div>
  );
}
