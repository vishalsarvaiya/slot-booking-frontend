import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { AvailabilityForm } from '../components/dashboard/AvailabilityForm.jsx';
import { SavedSlotsPanel } from '../components/dashboard/SavedSlotsPanel.jsx';
import { BookingLinksPanel } from '../components/dashboard/BookingLinksPanel.jsx';
import { Brand } from '../components/ui/Brand.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { ClockIcon, LogOutIcon } from '../components/Icons.jsx';
import { getInitials } from '../utils/format.js';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const { user, meta, logout } = useAuth();
  const [savedSlots, setSavedSlots] = useState([]);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const handleSaved = useCallback((availability) => {
    setSavedSlots((current) => {
      if (current.some((slot) => slot.id === availability.id)) {
        return current;
      }
      return [...current, availability];
    });
  }, []);

  async function handleLogout() {
    if (loggingOut) {
      return;
    }

    setLoggingOut(true);
    setLogoutError('');

    try {
      await logout();
    } catch (error) {
      setLogoutError(error?.message || 'We could not sign you out. Please try again.');
      setLoggingOut(false);
    }
  }

  const slotMinutes = meta?.slotMinutes ?? 30;
  const timezone = meta?.timezone || 'UTC';

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brandLink} aria-label="Slotwise dashboard">
            <Brand />
          </Link>

          <div className={styles.account}>
            <div className={styles.identity}>
              <span className={styles.avatar} aria-hidden="true">
                {getInitials(user.name)}
              </span>
              <span className={styles.identityText}>
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={styles.logoutButton}
              onClick={handleLogout}
              loading={loggingOut}
              aria-label="Sign out"
            >
              {!loggingOut ? <LogOutIcon size={15} /> : null}
              <span className={styles.signOutLabel}>{loggingOut ? 'Signing out…' : 'Sign out'}</span>
            </Button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        {logoutError ? (
          <Alert variant="error" className={styles.logoutAlert}>
            {logoutError}
          </Alert>
        ) : null}

        <section className={styles.intro}>
          <div className={styles.introCopy}>
            <p className="eyebrow">Your availability</p>
            <h1>
              Open hours, <em>beautifully simple.</em>
            </h1>
            <p className={styles.lead}>
              Set the windows when you&apos;re free to meet. Save them one by one, then share a link
              so others can pick a slot.
            </p>
          </div>

          <div className={styles.metaCard}>
            <span className={styles.metaIcon}>
              <ClockIcon size={20} />
            </span>
            <div>
              <strong>{slotMinutes}-minute slots</strong>
              <span>Times use {timezone}</span>
            </div>
          </div>
        </section>

        <div className={styles.grid}>
          <section className={`card ${styles.builderCard}`} aria-labelledby="availability-heading">
            <AvailabilityForm onSaved={handleSaved} />
          </section>

          <div className={styles.sidebar}>
            <SavedSlotsPanel slots={savedSlots} />
            <BookingLinksPanel />
          </div>
        </div>
      </main>

      <footer className={styles.footer}>
        <span>Slotwise</span>
        <span>Simple, conflict-free scheduling.</span>
      </footer>
    </div>
  );
}
