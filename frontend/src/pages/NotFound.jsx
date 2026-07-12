import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page-container not-found">
      <h1 className="page-title">404 — Page not found</h1>
      <p className="page-subtitle">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link to="/" className="btn btn-primary">
        Go home
      </Link>
    </div>
  );
}
