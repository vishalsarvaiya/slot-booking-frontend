import { Link } from 'react-router-dom';
import { Brand } from '../components/ui/Brand.jsx';
import { ArrowRightIcon } from '../components/Icons.jsx';
import styles from './NotFoundPage.module.css';

export default function NotFoundPage({
  kicker = '404 · Page not found',
  title = 'We looked everywhere for that page.',
  message = 'The address may be mistyped, or the page may have moved. Head back to Slotwise to keep scheduling.',
}) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/" className={styles.brand} aria-label="Slotwise home">
          <Brand />
        </Link>
      </header>

      <main className={styles.main}>
        <div className={styles.panel}>
          <p className={styles.code} aria-hidden="true">
            4<span>0</span>4
          </p>
          <p className="eyebrow">{kicker}</p>
          <h1>{title}</h1>
          <p className={styles.message}>{message}</p>
          <Link to="/" className="btn btn--primary btn--lg">
            Back to Slotwise
            <ArrowRightIcon size={17} />
          </Link>
        </div>
      </main>

      <footer className={styles.footer}>Slotwise · Simple, conflict-free scheduling.</footer>
    </div>
  );
}
