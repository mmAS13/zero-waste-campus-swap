import { whatsappLink } from '../utils/helpers';

// Shown only after a request is approved: the other party's contact details
export default function ContactCard({ title, person, pickupLocation, itemTitle }) {
  if (!person) return null;
  const text = `Hi ${person.name}, I'm contacting you about "${itemTitle}" on Zero-Waste Campus Swap.`;

  return (
    <div className="contact-card">
      <div className="d-flex align-items-center mb-2">
        <i className="bi bi-patch-check-fill me-2" />
        <strong>{title}</strong>
      </div>
      <div className="fw-semibold">{person.name}</div>
      <div className="small text-muted mb-2">
        {person.department} · Semester {person.semester}
      </div>
      {person.contact && (
        <div className="mb-2">
          <i className="bi bi-telephone me-2" />
          <a href={`tel:${person.contact.replace(/\s/g, '')}`}>{person.contact}</a>
        </div>
      )}
      {pickupLocation && (
        <div className="mb-3">
          <i className="bi bi-geo-alt me-2" />
          Meet at: <strong>{pickupLocation}</strong>
        </div>
      )}
      {person.contact && (
        <a
          href={whatsappLink(person.contact, text)}
          target="_blank"
          rel="noreferrer"
          className="btn btn-success btn-sm"
        >
          <i className="bi bi-whatsapp me-2" />
          Chat on WhatsApp
        </a>
      )}
    </div>
  );
}
