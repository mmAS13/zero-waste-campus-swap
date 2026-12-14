import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import ImpactMeter from '../components/ImpactMeter';
import ItemCard from '../components/ItemCard';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import useImpactStats from '../hooks/useImpactStats';
import { CATEGORIES } from '../utils/constants';
import { CATEGORY_ICONS, formatPKR } from '../utils/helpers';

const STEPS = [
  {
    icon: 'bi-camera',
    title: 'Post what you do not need',
    text: 'Snap a photo of that spare textbook, lab coat or calculator and list it as a free donation or open to swap.',
  },
  {
    icon: 'bi-chat-heart',
    title: 'Students send requests',
    text: 'Classmates request your item with a short message or a swap offer. You decide who gets it.',
  },
  {
    icon: 'bi-people',
    title: 'Hand over on campus',
    text: 'Approve a request and contact details are shared so you can meet at the pickup spot.',
  },
];

export default function Home() {
  const { user } = useAuth();
  const { stats, error } = useImpactStats();
  const [recent, setRecent] = useState([]);
  const [loadingRecent, setLoadingRecent] = useState(true);

  useEffect(() => {
    api
      .get('/items', { params: { status: 'Available', limit: 4 } })
      .then(({ data }) => setRecent(data.items))
      .catch(() => {})
      .finally(() => setLoadingRecent(false));
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="row align-items-center gy-5">
            <div className="col-lg-7">
              <span className="hero-eyebrow">
                <i className="bi bi-leaf me-2" />
                Circular economy, powered by students
              </span>
              <h1 className="hero-title">
                Don&apos;t throw it away.
                <br />
                <span>Pass it on, swap it, reuse it.</span>
              </h1>
              <p className="hero-lead">
                Donate, swap or claim unused textbooks, lab coats, stationery and electronics right on
                your campus. Save money, cut waste and keep our campus green.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/browse" className="btn btn-light btn-lg px-4 fw-semibold">
                  <i className="bi bi-search me-2" />
                  Browse items
                </Link>
                <Link
                  to={user ? '/items/new' : '/register'}
                  className="btn btn-outline-light btn-lg px-4 fw-semibold"
                >
                  <i className="bi bi-plus-circle me-2" />
                  {user ? 'Post an item' : 'Join the network'}
                </Link>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="hero-card">
                <div className="hero-card-icon">
                  <i className="bi bi-recycle" />
                </div>
                <div className="hero-card-title">Campus impact so far</div>
                <div className="row text-center g-2 mt-1">
                  <div className="col-6">
                    <div className="hero-num">{stats ? stats.itemsSaved : '-'}</div>
                    <div className="hero-num-label">items saved</div>
                  </div>
                  <div className="col-6">
                    <div className="hero-num">{stats ? formatPKR(stats.moneySaved) : '-'}</div>
                    <div className="hero-num-label">money saved</div>
                  </div>
                </div>
                <div className="hero-card-foot">
                  <i className="bi bi-people me-2" />
                  {stats ? `${stats.totalUsers} students and counting` : 'Loading...'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container section-pad pb-0">
        <div className="row g-3">
          {CATEGORIES.map((c) => (
            <div key={c} className="col-6 col-md">
              <Link to={`/browse?category=${encodeURIComponent(c)}`} className="category-tile">
                <i className={`bi ${CATEGORY_ICONS[c]}`} />
                <span>{c}</span>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Impact meter */}
      <section className="container section-pad">
        <div className="section-head">
          <span className="section-kicker">Impact meter</span>
          <h2>What our campus has saved together</h2>
        </div>
        <ImpactMeter stats={stats} error={error} />
      </section>

      {/* Recent items */}
      <section className="container pb-5">
        <div className="d-flex justify-content-between align-items-end mb-3">
          <div className="section-head mb-0">
            <span className="section-kicker">Fresh listings</span>
            <h2 className="mb-0">Recently added</h2>
          </div>
          <Link to="/browse" className="fw-semibold">
            View all <i className="bi bi-arrow-right" />
          </Link>
        </div>
        {loadingRecent ? (
          <Spinner />
        ) : recent.length === 0 ? (
          <div className="panel text-center text-muted">
            Nothing listed yet. Be the first to{' '}
            <Link to={user ? '/items/new' : '/register'}>post an item</Link>!
          </div>
        ) : (
          <div className="row g-3">
            {recent.map((item) => (
              <div key={item._id} className="col-6 col-lg-3">
                <ItemCard item={item} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="how-section">
        <div className="container section-pad">
          <div className="section-head text-center">
            <span className="section-kicker">How it works</span>
            <h2>Three simple steps</h2>
          </div>
          <div className="row g-4">
            {STEPS.map((s, i) => (
              <div key={s.title} className="col-md-4">
                <div className="step-card h-100">
                  <div className="step-num">{i + 1}</div>
                  <i className={`bi ${s.icon} step-icon`} />
                  <h5 className="fw-bold">{s.title}</h5>
                  <p className="text-muted mb-0">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
