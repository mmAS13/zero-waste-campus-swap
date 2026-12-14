import { useState } from 'react';
import api, { errMsg } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DEPARTMENTS } from '../utils/constants';
import { CONTACT_REGEX } from '../utils/helpers';

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: user.name,
    department: user.department,
    semester: String(user.semester),
    contact: user.contact,
    currentPassword: '',
    newPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((errs) => ({ ...errs, [key]: undefined }));
  };
  const invalid = (key) => (errors[key] ? 'is-invalid' : '');

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.department.trim()) errs.department = 'Department is required';
    if (!CONTACT_REGEX.test(form.contact.trim())) errs.contact = 'Enter a valid WhatsApp / phone number';
    if (form.newPassword) {
      if (!form.currentPassword) errs.currentPassword = 'Enter your current password to change it';
      if (form.newPassword.length < 6) errs.newPassword = 'New password must be at least 6 characters';
    }
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    setServerError('');
    try {
      const payload = {
        name: form.name.trim(),
        department: form.department.trim(),
        semester: Number(form.semester),
        contact: form.contact.trim(),
      };
      if (form.newPassword) {
        payload.currentPassword = form.currentPassword;
        payload.newPassword = form.newPassword;
      }
      const { data } = await api.put('/auth/me', payload);
      setUser(data.user);
      setForm((f) => ({ ...f, currentPassword: '', newPassword: '' }));
      toast.success('Profile updated');
    } catch (err) {
      setServerError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container page-pad">
      <div className="row justify-content-center">
        <div className="col-lg-8 col-xl-7">
          <h1 className="page-title">Your profile</h1>

          <div className="panel d-flex align-items-center gap-3 mb-3">
            <span className="avatar xl">{user.name.charAt(0).toUpperCase()}</span>
            <div>
              <div className="fw-bold fs-5">{user.name}</div>
              <div className="text-muted small">{user.email}</div>
              <div className="text-muted small">
                {user.department} · Semester {user.semester}
              </div>
            </div>
          </div>

          {serverError && <div className="alert alert-danger">{serverError}</div>}

          <form className="panel" onSubmit={submit} noValidate>
            <h5 className="fw-bold mb-3">Student details</h5>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label fw-semibold">Full name</label>
                <input type="text" className={`form-control ${invalid('name')}`} value={form.name} onChange={set('name')} />
                <div className="invalid-feedback">{errors.name}</div>
              </div>
              <div className="col-md-8">
                <label className="form-label fw-semibold">Department</label>
                <input type="text" list="profile-departments" className={`form-control ${invalid('department')}`} value={form.department} onChange={set('department')} />
                <datalist id="profile-departments">
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
                <div className="invalid-feedback">{errors.department}</div>
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Semester</label>
                <select className="form-select" value={form.semester} onChange={set('semester')}>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold">Contact / WhatsApp number</label>
                <input type="tel" className={`form-control ${invalid('contact')}`} value={form.contact} onChange={set('contact')} />
                <div className="invalid-feedback">{errors.contact}</div>
              </div>
            </div>

            <hr className="my-4" />

            <h5 className="fw-bold mb-3">Change password</h5>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Current password</label>
                <input type="password" className={`form-control ${invalid('currentPassword')}`} value={form.currentPassword} onChange={set('currentPassword')} autoComplete="current-password" />
                <div className="invalid-feedback">{errors.currentPassword}</div>
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">New password</label>
                <input type="password" className={`form-control ${invalid('newPassword')}`} value={form.newPassword} onChange={set('newPassword')} autoComplete="new-password" placeholder="Leave blank to keep current" />
                <div className="invalid-feedback">{errors.newPassword}</div>
              </div>
            </div>

            <div className="d-flex justify-content-end mt-4">
              <button type="submit" className="btn btn-primary px-4" disabled={saving}>
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
