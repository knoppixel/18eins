import { type FormEvent, useEffect, useState } from 'react';

interface MitmachenModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MitmachenModal({ isOpen, onClose }: MitmachenModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('banner-spenden');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setName('');
    setEmail('');
    setMessage('');
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mitmachen-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleResetAndClose();
      }}
    >
      <div className="modal-card">
        <button
          type="button"
          className="modal-card__close"
          onClick={handleResetAndClose}
          aria-label="Dialog schließen"
        >
          ×
        </button>

        <p className="section-eyebrow section-eyebrow--rot">Mach mit · 18/EINS</p>
        <h3 id="mitmachen-modal-title" className="modal-card__title">
          Werde Teil des Wandels.
        </h3>
        <p className="modal-card__desc">
          Du hast ausgediente PVC-Werbebanner, möchtest bei einem Näh-Workshop dabei sein oder als
          Partner mitwirken? Schreib uns kurz.
        </p>

        {submitted ? (
          <div className="modal-success">
            <h4>Vielen Dank, {name || 'Freund:in'}!</h4>
            <p>
              Deine Nachricht ist bei 18/EINS eingegangen. Wir melden uns schnellstmöglich unter{' '}
              <strong>{email}</strong>.
            </p>
            <div style={{ marginTop: 12 }}>
              <button
                type="button"
                className="btn btn--koralle"
                onClick={handleResetAndClose}
              >
                Zurück zur Seite
              </button>
            </div>
          </div>
        ) : (
          <form className="modal-form" onSubmit={handleSubmit}>
            <div className="modal-field">
              <label htmlFor="mitmachen-name">Name / Organisation</label>
              <input
                id="mitmachen-name"
                type="text"
                required
                placeholder="z. B. Kulturverein Frankfurt"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="modal-field">
              <label htmlFor="mitmachen-email">E-Mail</label>
              <input
                id="mitmachen-email"
                type="email"
                required
                placeholder="name@beispiel.de"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="modal-field">
              <label htmlFor="mitmachen-topic">Wie möchtest du mitmachen?</label>
              <select
                id="mitmachen-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                <option value="banner-spenden">Alte PVC-Banner spenden</option>
                <option value="workshop">Näh-Workshop / Mithelfen</option>
                <option value="kooperation">Partnerschaft / Kooperation</option>
                <option value="unikat">Anfrage zu Unikat-Taschen</option>
              </select>
            </div>

            <div className="modal-field">
              <label htmlFor="mitmachen-msg">Nachricht</label>
              <textarea
                id="mitmachen-msg"
                rows={3}
                placeholder="Erzähl uns kurz von deiner Idee oder deinem Material..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn--tinte" style={{ marginTop: 6 }}>
              <span>NACHRICHT SENDEN</span>
              <span className="btn__arrow" aria-hidden="true">
                →
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
