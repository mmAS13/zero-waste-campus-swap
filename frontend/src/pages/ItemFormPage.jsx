import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg, imageUrl } from '../api/client';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, CONDITIONS, PICKUP_SPOTS, TYPES } from '../utils/constants';

const EMPTY = {
  title: '',
  description: '',
  category: 'Books',
  condition: 'Good',
  type: 'Free Donation',
  estimatedValue: '',
  pickupLocation: '',
};

const MAX_MB = 5;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

// Used for both "Post an item" (/items/new) and "Edit item" (/items/:id/edit)
export default function ItemFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [existingImage, setExistingImage] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  // Load the existing item when editing
  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/items/${id}`)
      .then(({ data }) => {
        const it = data.item;
        if (it.owner._id !== user._id) {
          toast.error('You can only edit your own listings');
          navigate('/dashboard');
          return;
        }
        if (it.status !== 'Available') {
          toast.error('Claimed items can no longer be edited');
          navigate(`/items/${id}`);
          return;
        }
        setForm({
          title: it.title,
          description: it.description,
          category: it.category,
          condition: it.condition,
          type: it.type,
          estimatedValue: String(it.estimatedValue),
          pickupLocation: it.pickupLocation,
        });
        setExistingImage(it.image);
      })
      .catch((err) => setServerError(errMsg(err)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Local preview for a newly picked image
  useEffect(() => {
    if (!file) {
      setPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((errs) => ({ ...errs, [key]: undefined }));
  };

  const pickFile = (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    if (!ALLOWED.includes(picked.type)) {
      setErrors((errs) => ({ ...errs, image: 'Only JPG, PNG or WEBP images are allowed' }));
      return;
    }
    if (picked.size > MAX_MB * 1024 * 1024) {
      setErrors((errs) => ({ ...errs, image: `Image must be smaller than ${MAX_MB} MB` }));
      return;
    }
    setErrors((errs) => ({ ...errs, image: undefined }));
    setFile(picked);
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    if (form.estimatedValue === '' || Number(form.estimatedValue) < 0 || Number.isNaN(Number(form.estimatedValue))) {
      errs.estimatedValue = 'Enter an estimated value of 0 or more';
    }
    if (!form.pickupLocation.trim()) errs.pickupLocation = 'Pickup location is required';
    if (!file && !existingImage) errs.image = 'Please add a photo of the item';
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, typeof v === 'string' ? v.trim() : v));
    if (file) fd.append('image', file);

    setSaving(true);
    setServerError('');
    try {
      const { data } = isEdit ? await api.put(`/items/${id}`, fd) : await api.post('/items', fd);
      toast.success(isEdit ? 'Listing updated' : 'Item posted! Thanks for keeping it out of the bin.');
      navigate(`/items/${data.item._id}`);
    } catch (err) {
      setServerError(errMsg(err));
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading listing..." className="py-6" />;

  const shownImage = preview || (existingImage ? imageUrl(existingImage) : '');
  const invalid = (key) => (errors[key] ? 'is-invalid' : '');

  return (
    <div className="container page-pad">
      <div className="row justify-content-center">
        <div className="col-lg-9 col-xl-8">
          <h1 className="page-title">{isEdit ? 'Edit listing' : 'Post an item'}</h1>
          <p className="text-muted">
            Give your unused item a second life. Clear photos and honest conditions get claimed faster.
          </p>

          {serverError && <div className="alert alert-danger">{serverError}</div>}

          <form className="panel" onSubmit={submit} noValidate>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label fw-semibold">Title</label>
                <input
                  type="text"
                  className={`form-control ${invalid('title')}`}
                  maxLength={100}
                  placeholder="e.g. Engineering Mathematics - Kreyszig 10th Ed"
                  value={form.title}
                  onChange={set('title')}
                />
                <div className="invalid-feedback">{errors.title}</div>
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">Description</label>
                <textarea
                  className={`form-control ${invalid('description')}`}
                  rows={4}
                  maxLength={1000}
                  placeholder="Describe the item, which course or semester it suits, and any wear or missing parts."
                  value={form.description}
                  onChange={set('description')}
                />
                <div className="invalid-feedback">{errors.description}</div>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">Category</label>
                <select className="form-select" value={form.category} onChange={set('category')}>
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">Condition</label>
                <select className="form-select" value={form.condition} onChange={set('condition')}>
                  {CONDITIONS.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">Listing type</label>
                <div className="row g-2">
                  {TYPES.map((t) => (
                    <div className="col-sm-6" key={t}>
                      <label className={`type-option ${form.type === t ? 'selected' : ''}`}>
                        <input
                          type="radio"
                          name="type"
                          value={t}
                          checked={form.type === t}
                          onChange={set('type')}
                          className="d-none"
                        />
                        <i className={`bi ${t === 'Free Donation' ? 'bi-gift' : 'bi-arrow-left-right'} fs-4`} />
                        <div>
                          <div className="fw-bold">{t}</div>
                          <div className="small text-muted">
                            {t === 'Free Donation'
                              ? 'Give it away, no strings attached'
                              : 'Happy to exchange for something useful'}
                          </div>
                        </div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">Estimated value (PKR)</label>
                <div className="input-group has-validation">
                  <span className="input-group-text">PKR</span>
                  <input
                    type="number"
                    min="0"
                    className={`form-control ${invalid('estimatedValue')}`}
                    placeholder="e.g. 2500"
                    value={form.estimatedValue}
                    onChange={set('estimatedValue')}
                  />
                  <div className="invalid-feedback">{errors.estimatedValue}</div>
                </div>
                <div className="form-text">Used to calculate money saved on the Impact Meter.</div>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">Pickup location on campus</label>
                <input
                  type="text"
                  list="pickup-spots"
                  className={`form-control ${invalid('pickupLocation')}`}
                  maxLength={120}
                  placeholder="e.g. Main Library entrance"
                  value={form.pickupLocation}
                  onChange={set('pickupLocation')}
                />
                <datalist id="pickup-spots">
                  {PICKUP_SPOTS.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
                <div className="invalid-feedback">{errors.pickupLocation}</div>
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">
                  Photo <span className="text-danger">*</span>{' '}
                  <span className="text-muted fw-normal">(required, JPG/PNG/WEBP up to {MAX_MB} MB)</span>
                </label>
                <div className={`upload-box ${errors.image ? 'has-error' : ''}`}>
                  {shownImage ? (
                    <div className="upload-preview">
                      <img src={shownImage} alt="Preview" />
                      {preview && (
                        <button
                          type="button"
                          className="btn btn-sm btn-light upload-remove"
                          onClick={() => setFile(null)}
                        >
                          <i className="bi bi-x-lg me-1" />
                          Remove
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="text-center text-muted">
                      <i className="bi bi-cloud-arrow-up fs-1 d-block" />
                      Click to choose a photo of the item
                    </div>
                  )}
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pickFile} />
                </div>
                {errors.image && <div className="text-danger small mt-1">{errors.image}</div>}
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <Link to={isEdit ? `/items/${id}` : '/browse'} className="btn btn-light">
                Cancel
              </Link>
              <button type="submit" className="btn btn-primary px-4" disabled={saving}>
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Saving...
                  </>
                ) : isEdit ? (
                  'Save changes'
                ) : (
                  'Post item'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
