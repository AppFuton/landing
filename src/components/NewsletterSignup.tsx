import React, { useState, useEffect } from 'react';

// Message and email are sent to the API as one string, separated by this marker.
const MESSAGE_SEPARATOR = '\n---\n';

const terminalMessages = [
  '> Compiling message...',
  '> Opening channel...',
  '> Sending message...',
  '> Awaiting confirmation...'
];

interface NewsletterSignupProps {
  isVisible: boolean;
}

export const NewsletterSignup: React.FC<NewsletterSignupProps> = ({ isVisible }) => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  useEffect(() => {
    if (status === 'loading') {
      const interval = setInterval(() => {
        setCurrentMessageIndex((prev) => (prev + 1) % terminalMessages.length);
      }, 800);
      return () => clearInterval(interval);
    }
  }, [status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setCurrentMessageIndex(0);

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload: `${message.trim()}${MESSAGE_SEPARATOR}${email.trim()}` })
      });

      if (response.ok) {
        setStatus('success');
        setStatusMessage('Message sent! We will reply to your email if needed.');
        setEmail('');
        setMessage('');
      } else {
        throw new Error('Sending failed');
      }
    } catch (err) {
      setStatus('error');
      setStatusMessage('Failed to send message. Please try again.');
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div
          className={`flex flex-col gap-5 transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <div className="flex flex-col gap-2">
            <label
              htmlFor="message"
              className="text-xs uppercase tracking-[0.3em] text-on-surface-muted font-terminal"
            >
              Message:
            </label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={5}
              className="w-full resize-y px-4 py-2 border-2 border-primary/30 bg-surface-elevated text-on-surface font-mono focus:outline-none focus:ring-2 focus:ring-primary placeholder-on-surface-muted terminal-box"
              placeholder="Need a source? Found a bug? Tell us."
              disabled={status === 'loading'}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="email"
              className="text-xs uppercase tracking-[0.3em] text-on-surface-muted font-terminal"
            >
              Email:
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 min-w-0 px-4 py-2 border-2 border-primary/30 bg-surface-elevated text-on-surface font-mono focus:outline-none focus:ring-2 focus:ring-primary placeholder-on-surface-muted terminal-box"
                placeholder="user@domain.xyz"
                disabled={status === 'loading'}
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="px-6 py-2 bg-primary text-background font-medium font-terminal uppercase tracking-wider text-sm hover:bg-primary-hover transition-colors disabled:opacity-50 terminal-box border-2 border-primary"
              >
                {status === 'loading' ? '[...]' : '[ SEND ]'}
              </button>
            </div>
          </div>
        </div>

        {status === 'loading' && (
          <div className="text-primary text-sm font-mono animate-pulse">
            <span className="text-primary">&gt;</span> {terminalMessages[currentMessageIndex]}
          </div>
        )}

        {status === 'success' && (
          <p className="text-primary text-sm font-mono">
            <span className="text-primary">&gt;</span> {statusMessage}
          </p>
        )}

        {status === 'error' && (
          <p className="text-red-500 text-sm font-mono">
            <span className="text-red-500">!</span> {statusMessage}
          </p>
        )}
      </form>
    </div>
  );
};
