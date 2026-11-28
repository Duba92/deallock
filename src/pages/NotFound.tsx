import { Link } from 'react-router-dom';

const NotFound = () => (
    <div className="container flex min-h-[60vh] flex-col items-start justify-center gap-4 py-16">
        <p className="font-mono text-sm text-muted-foreground">404</p>
        <h1 className="text-4xl font-bold">This page doesn't exist.</h1>
        <Link to="/" className="text-sm font-semibold text-primary hover:underline">
            Back to DealLock →
        </Link>
    </div>
);

export default NotFound;
