import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Check, Copy, ExternalLink, Link, LoaderCircle } from 'lucide-react';
import { generateBookingLink } from '@/api/bookingLinks.js';
import { Alert } from '@/components/ui/alert.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Card } from '@/components/ui/card.jsx';
import { Input } from '@/components/ui/input.jsx';

function toShareUrl(path) {
  return new URL(path, window.location.origin).toString();
}

export function BookingLinksPanel() {
  const [links, setLinks] = useState([]);
  const [copyError, setCopyError] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const generateMutation = useMutation({ mutationFn: generateBookingLink });
  const generating = generateMutation.isPending;
  const generateError = generateMutation.isError
    ? generateMutation.error?.message || 'We could not generate a link. Please try again.'
    : '';

  function handleGenerate() {
    if (generating) {
      return;
    }

    setCopyError('');
    generateMutation.mutate(undefined, {
      onSuccess: ({ bookingLink }) => {
        setLinks((current) => [bookingLink, ...current]);
        setCopiedId('');
      },
    });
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
    <Card
      className="bg-[linear-gradient(160deg,#fffcf7_0%,#fbf6ee_100%)] p-6"
      aria-labelledby="booking-links-heading"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow mb-[0.45rem] text-pine">Share</p>
          <h2 id="booking-links-heading" className="text-[1.42rem]">
            Booking links
          </h2>
        </div>
        {links.length > 0 ? (
          <span
            className="grid h-8 min-w-8 shrink-0 place-items-center rounded-full bg-clay-soft px-2 text-[0.78rem] font-extrabold tabular-nums text-clay-dark"
            aria-label={`${links.length} generated ${links.length === 1 ? 'link' : 'links'}`}
          >
            {links.length}
          </span>
        ) : null}
      </div>

      <p className="mt-[0.55rem] text-[0.86rem] leading-[1.62] text-slate">
        Create a shareable page for your open hours, then send it to anyone you would like to meet
        with.
      </p>

      {generateError ? (
        <Alert variant="error" className="mt-[0.9rem]">
          {generateError}
        </Alert>
      ) : null}

      {links.length > 0 ? (
        <ul className="scroll-thin mt-4 flex max-h-[20rem] flex-col gap-[0.65rem] overflow-y-auto pr-0.5">
          {links.map((link, index) => {
            const copied = copiedId === link.id;

            return (
              <li
                key={link.id}
                className="animate-fade-up rounded-2xl border border-line bg-[#fffdf9] p-3"
              >
                <div className="mb-[0.45rem] flex items-center justify-between gap-3">
                  <span className="text-[0.67rem] font-extrabold uppercase leading-[1.2] tracking-[0.09em] text-clay-dark">
                    {index === 0 ? 'Newest link' : 'Booking link'}
                  </span>
                  <span className="text-[0.69rem] font-semibold text-slate">30-min slots</span>
                </div>
                <div className="flex flex-col gap-[0.55rem]">
                  <Input
                    value={toShareUrl(link.path)}
                    readOnly
                    aria-label="Shareable booking link"
                    onFocus={(event) => event.target.select()}
                    className="h-[38px] rounded-[10px] border-line bg-paper px-[0.7rem] py-0 text-[0.78rem] font-semibold text-ink-soft focus-visible:border-pine focus-visible:bg-white focus-visible:ring-[3px]"
                  />
                  <div className="grid grid-cols-2 gap-[0.45rem] [&>*]:w-full">
                    <Button
                      type="button"
                      size="sm"
                      variant={copied ? 'secondary' : 'default'}
                      onClick={() => handleCopy(link)}
                      aria-label={copied ? 'Booking link copied' : 'Copy booking link'}
                    >
                      {copied ? (
                        <Check className="size-[15px]" aria-hidden="true" />
                      ) : (
                        <Copy className="size-[15px]" aria-hidden="true" />
                      )}
                      {copied ? 'Copied' : 'Copy'}
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <a
                        href={link.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open booking page in a new tab"
                      >
                        Open
                        <ExternalLink className="size-[15px]" aria-hidden="true" />
                      </a>
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      {copyError ? (
        <Alert variant="error" className="mt-[0.9rem]">
          {copyError}
        </Alert>
      ) : null}

      <Button
        type="button"
        variant={links.length > 0 ? 'secondary' : 'default'}
        size="lg"
        className="mt-4 w-full"
        disabled={generating}
        aria-busy={generating || undefined}
        onClick={handleGenerate}
      >
        {generating ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : null}
        {generating ? 'Generating…' : links.length > 0 ? 'Generate another link' : 'Generate link'}
        {!generating ? <Link className="size-[17px]" aria-hidden="true" /> : null}
      </Button>

      <p className="mt-[0.8rem] text-center text-[0.74rem] leading-[1.55] text-slate">
        Each link tracks its own bookings, so a slot booked through one link stays open on the
        others.
      </p>

      <p className="sr-only" aria-live="polite">
        {copiedId ? 'Booking link copied to clipboard.' : ''}
      </p>
    </Card>
  );
}
