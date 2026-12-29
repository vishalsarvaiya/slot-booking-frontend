import { Link } from 'react-router-dom';
import { Brand } from '../components/ui/Brand.jsx';
import { CheckIcon } from '../components/Icons.jsx';
import styles from './AuthLayout.module.css';

export function AuthLayout({ children }) {
  const year = new Date().getFullYear();

  return (
    <div className={styles.page}>
      <aside className={styles.story}>
        <Link to="/" className={styles.storyBrand} aria-label="Slotwise home">
          <Brand onDark />
        </Link>

        <div className={styles.storyCopy}>
          <p className="eyebrow eyebrow--light">Scheduling, simplified</p>
          <h1>
            Share your time.
            <br />
            <em>Keep your focus.</em>
          </h1>
          <p className={styles.storyLead}>
            Open the hours that work for you, share one link, and let people book without the
            back-and-forth.
          </p>
        </div>

        <div className={styles.preview} aria-hidden="true">
          <div className={styles.previewCard}>
            <div className={styles.previewTop}>
              <div className={styles.previewDate}>
                <span>Thursday</span>
                <strong>24</strong>
              </div>
              <span className={styles.previewTag}>3 slots open</span>
            </div>
            <div className={styles.previewRule} />
            <div className={styles.previewSlots}>
              <span className={styles.previewSlotActive}>10:30 AM</span>
              <span>2:00 PM</span>
              <span>3:30 PM</span>
              <span className={styles.previewSlotMuted}>4:00 PM</span>
            </div>
            <p className={styles.previewCaption}>30-minute slots</p>
          </div>

          <div className={styles.noteCard}>
            <span className={styles.noteCheck}>
              <CheckIcon size={14} />
            </span>
            <div>
              <strong>You&apos;re booked!</strong>
              <span>Thursday · 10:30 – 11:00 AM</span>
            </div>
          </div>
        </div>

        <ul className={styles.points}>
          <li>
            <CheckIcon size={14} /> 30-minute time slots
          </li>
          <li>
            <CheckIcon size={14} /> Conflict-free by default
          </li>
          <li>
            <CheckIcon size={14} /> One link to share
          </li>
        </ul>
      </aside>

      <main className={styles.main}>
        <div className={styles.formContainer}>{children}</div>
        <p className={styles.footnote}>© {year} Slotwise. Made for calmer scheduling.</p>
      </main>
    </div>
  );
}
