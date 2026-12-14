import { useState } from 'react';
import api, { errMsg } from '../api/client';
import { useToast } from '../context/ToastContext';
import Modal from './Modal';

export default function RequestModal({ item, show, onClose, onSent }) {
  const toast = useToast();
  const [message, setMessage] = useState('');
  const [swapOffer, setSwapOffer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isSwap = item.type === 'Open to Swap';

  const submit = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Please write a short message for the owner.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post('/claims', { itemId: item._id, message, swapOffer });
      toast.success('Request sent! The owner will review it soon.');
      setMessage('');
      setSwapOffer('');
      onSent();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal show={show} onClose={onClose} title={isSwap ? 'Request to swap' : 'Request to claim'}>
      <form onSubmit={submit} noValidate>
        <p className="text-muted small">
          You are requesting <strong>{item.title}</strong>. Contact details are shared only after the
          owner approves your request.
        </p>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <div className="mb-3">
          <label className="form-label fw-semibold">Message to owner</label>
          <textarea
            className="form-control"
            rows={4}
            maxLength={500}
            placeholder="Hi! I need this for my upcoming course. I can pick it up from campus any day after 2 pm."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <div className="form-text text-end">{message.length}/500</div>
        </div>

        {isSwap && (
          <div className="mb-3">
            <label className="form-label fw-semibold">
              What can you offer in return? <span className="text-muted fw-normal">(optional)</span>
            </label>
            <input
              type="text"
              className="form-control"
              maxLength={200}
              placeholder="e.g. A4 notebook set or a scientific calculator"
              value={swapOffer}
              onChange={(e) => setSwapOffer(e.target.value)}
            />
          </div>
        )}

        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="btn btn-light" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                Sending...
              </>
            ) : (
              <>
                <i className="bi bi-send me-2" />
                Send request
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
