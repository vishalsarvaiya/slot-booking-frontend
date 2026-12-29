import { useState } from 'react';
import { generateBookingLink } from '../../api/bookingLinks.js';
import { Alert } from '../ui/Alert.jsx';
import { Button } from '../ui/Button.jsx';
import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  LinkIcon,
} from '../Icons.jsx';
import styles from './BookingLinksPanel.module.css';

function toShareUrl(path) {
  return new URL(path, window.location.origin).toString();
}

export function BookingLinksPanel() {
  const [links, setLinks] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [copyError, setCopyError] = useState('');
  const [copiedId, setCopiedId] = useState('');

  async function handleGenerate() {
    if (generating) {
      return;
    }

    setGenerating(true);
    setError('');
    setCopyError('');

    try {
      const { bookingLink } = await generateBookingLink();
      setLinks((current) => [bookingLink, ...current]);
      setCopiedId('');
    } catch (requestError) {
      setError(requestError?.message || 'We could not generate a link. Please try again.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleCopy(link) {
    setCopyError('');

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard access is unavailable.');
      }
      await navigator.clipboard.writeText(toShareUrl(link.path));
      setCopiedId(link.id);
    } catch {
      setCopiedId('');
      setCopyError('Copying is not available in this browser. Select the link and copy it manually.');
    }
  }

  return (
    <section className={`card ${styles.panel}`} aria-labelledby="booking-links-heading">
      <header className={styles.head}>
        <div>
          <p className={`eyebrow eyebrow--pine ${styles.kicker}`}>Share</p>
          <h2 id="booking-links-heading" className={styles.title}>
            Booking links
          </h2>
        </div>
        {links.length > 0 ? (
          <span
            className={styles.count}
            aria-label={`${links.length} generated ${links.length === 1 ? 'link' : 'links'}`}
          >
            {links.length}
          </span>
        ) : null}
      </header>

      <p className={styles.lead}>
        Create a shareable page for your open hours, then send it to anyone you would like to meet
        with.
      </p>

      {error ? (
        <Alert variant="error" className={styles.feedback}>
          {error}
        </Alert>
      ) : null}

      {links.length > 0 ? (
        <ul className={styles.linkList}>
          {links.map((link, index) => {
            const copied = copiedId === link.id;

            return (
              <li key={link.id} className={styles.linkItem}>
                <div className={styles.linkMeta}>
                  <span className={styles.linkLabel}>
                    {index === 0 ? 'Newest link' : 'Booking link'}
                  </span>
                  <span className={styles.linkHint}>30-min slots</span>
                </div>
                <div className={styles.linkControl}>
                  <input
                    className={styles.linkInput}
                    value={toShareUrl(link.path)}
                    readOnly
                    aria-label="Shareable booking link"
                    onFocus={(event) => event.target.select()}
                  />
                  <div className={styles.linkActions}>
                    <Button
                      type="button"
                      size="sm"
                      variant={copied ? 'secondary' : 'primary'}
                      onClick={() => handleCopy(link)}
                      aria-label={copied ? 'Booking link copied' : 'Copy booking link'}
                    >
                      {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
                      {copied ? 'Copied' : 'Copy'}
                    </Button>
                    <a
                      className="btn btn--ghost btn--sm"
                      href={link.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open booking page in a new tab"
                    >
                      Open
                      <ExternalLinkIcon size={15} />
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      {copyError ? (
        <Alert variant="error" className={styles.feedback}>
          {copyError}
        </Alert>
      ) : null}

      <Button
        type="button"
        variant={links.length > 0 ? 'secondary' : 'primary'}
        size="lg"
        block
        loading={generating}
        onClick={handleGenerate}
        className={styles.generateButton}
      >
        {generating ? 'Generating…' : links.length > 0 ? 'Generate another link' : 'Generate link'}
        {!generating ? <LinkIcon size={17} /> : null}
      </Button>

      <p className={styles.footnote}>
        Each link tracks its own bookings, so a slot booked through one link stays open on the
        others.
      </p>

      <p className="sr-only" aria-live="polite">
        {copiedId ? 'Booking link copied to clipboard.' : ''}
      </p>
    </section>
  );
}
