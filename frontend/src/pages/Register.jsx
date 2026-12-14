import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { errMsg } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DEPARTMENTS } from '../utils/constants';
import { CONTACT_REGEX } from '../utils/helpers';

const INITIAL = {
  name: '',
  email: '',
  password: '',
  confirm: '',
  department: '',
  semester: '',
  contact: '',
};

export default function Register() {
  const { user, register } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((errs) => ({ ...errs, [key]: undefined }));
  };
  const invalid = (key) => (errors[key] ? 'is-invalid' : '');

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = 'Enter a valid email address';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.confirm !== form.password) errs.confirm = 'Passwords do not match';
    if (!form.department.trim()) errs.department = 'Department is required';
    if (!form.semester) errs.semester = 'Select your semester';
    if (!CONTACT_REGEX.test(form.contact.trim())) errs.contact = 'Enter a valid WhatsApp / phone number';
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    setServerError('');
    try {
      const u = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        department: form.department.trim(),
        semester: Number(form.semester),
        contact: form.contact.trim(),
      });
      toast.success(`Welcome to the network, ${u.name.split(' ')[0]}!`);
    } catch (err) {
      setServerError(errMsg(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card wide">
        <div className="text-center mb-4">
          <span className="brand-mark lg mx-auto">
            <i className="bi bi-recycle" />
          </span>
          <h1 className="h3 fw-bold mt-3 mb-1">Join the Swap Network</h1>
          <p className="text-muted mb-0">Create your student profile and start swapping on campus.</p>
        </div>

        {serverError && <div className="alert alert-danger py-2">{serverError}</div>}

        <form onSubmit={submit} noValidate>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-semibold">Full name</label>
              <input type="text" className={`form-control ${invalid('name')}`} value={form.name} onChange={set('name')} placeholder="Ayesha Khan" />
              <div className="invalid-feedback">{errors.name}</div>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold">University email</label>
              <input type="email" className={`form-control ${invalid('email')}`} value={form.email} onChange={set('email')} placeholder="you@campus.edu" autoComplete="email" />
              <div className="invalid-feedback">{errors.email}</div>
            </div>

            <div className="col-md-6">
              <label className="form-label fw-semibold">Department</label>
              <input
                type="text"
                list="departments"
                className={`form-control ${invalid('department')}`}
                value={form.department}
                onChange={set('department')}
                placeholder="e.g. Computer Science"
              />
              <datalist id="departments">
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
              <div className="invalid-feedback">{errors.department}</div>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold">Semester</label>
              <select className={`form-select ${invalid('semester')}`} value={form.semester} onChange={set('semester')}>
                <option value="">Select semester</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((s) => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </select>
              <div className="invalid-feedback">{errors.semester}</div>
            </div>

            <div className="col-12">
              <label className="form-label fw-semibold">Contact / WhatsApp number</label>
              <input type="tel" className={`form-control ${invalid('contact')}`} value={form.contact} onChange={set('contact')} placeholder="+92 300 1234567" />
              <div className="invalid-feedback">{errors.contact}</div>
              <div className="form-text">Shared only with the other person after a request is approved.</div>
            </div>

            <div className="col-md-6">
              <label className="form-label fw-semibold">Password</label>
              <input type="password" className={`form-control ${invalid('password')}`} value={form.password} onChange={set('password')} autoComplete="new-password" placeholder="At least 6 characters" />
              <div className="invalid-feedback">{errors.password}</div>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold">Confirm password</label>
              <input type="password" className={`form-control ${invalid('confirm')}`} value={form.confirm} onChange={set('confirm')} autoComplete="new-password" placeholder="Repeat password" />
              <div className="invalid-feedback">{errors.confirm}</div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg w-100 mt-4" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                Creating account...
              </>
            ) : (
              'Create account'
            )}
          </button>
        </form>

        <p className="text-center text-muted mt-4 mb-0">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
