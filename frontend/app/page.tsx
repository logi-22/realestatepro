'use client';

import { useEffect, useState } from 'react';
import { getSession } from '../lib/demo';

const API =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const fallbackImages = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=900&q=80'
];

type Property = {
  id: number | string;
  title: string;
  description?: string;
  property_type?: string;
  location?: string;
  price?: number | string;
  image_url?: string;
  image?: string;
};

const demoProjects: Property[] = [
  {
    "id": "demo-1",
    "title": "Luxury 2 BHK Apartment",
    "location": "Chennai, Tamil Nadu",
    "price": 6500000,
    "property_type": "Residential",
    "description": "Sample property listing for demonstration."
  },
  {
    "id": "demo-2",
    "title": "Premium 3 BHK Villa",
    "location": "Puducherry",
    "price": 9500000,
    "property_type": "Residential",
    "description": "Sample property listing for demonstration."
  },
  {
    "id": "demo-3",
    "title": "Modern 2 BHK House",
    "location": "Coimbatore, Tamil Nadu",
    "price": 4500000,
    "property_type": "Residential",
    "description": "Sample property listing for demonstration."
  },
  {
    "id": "demo-4",
    "title": "Commercial Office Space",
    "location": "Chennai, Tamil Nadu",
    "price": 12500000,
    "property_type": "Commercial",
    "description": "Sample property listing for demonstration."
  },
  {
    "id": "demo-5",
    "title": "Residential Plot",
    "location": "Puducherry",
    "price": 2800000,
    "property_type": "Plots/Land",
    "description": "Sample property listing for demonstration."
  },
  {
    "id": "demo-6",
    "title": "Independent 4 BHK Villa",
    "location": "Bengaluru, Karnataka",
    "price": 18500000,
    "property_type": "Residential",
    "description": "Sample property listing for demonstration."
  }
];

export default function Home() {
  const [projects, setProjects] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  const [session, setSession] = useState<any>(null);

  const [activeTab, setActiveTab] = useState('Buy');
  const [search, setSearch] = useState('');
  const [propertyType, setPropertyType] = useState('All Properties');
  const [budget, setBudget] = useState('Any Budget');

  const [selectedProperty, setSelectedProperty] =
    useState<Property | null>(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    property_type: 'Residential',
    message: ''
  });

  // Load login session
  useEffect(() => {
    setSession(getSession());
  }, []);

  // Load properties from backend
  useEffect(() => {
    fetch(API + '/projects')
      .then(res => {
        if (!res.ok) {
          throw new Error('Unable to load properties');
        }
        return res.json();
      })
      .then(data => {
        setProjects(Array.isArray(data) && data.length > 0 ? data : demoProjects);
      })
      .catch(err => {
        console.error('Property loading error:', err);
        setProjects(demoProjects);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Filter properties
  const filteredProjects = projects.filter(p => {
    const searchMatch =
      (p.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.location || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(search.toLowerCase());

    const typeMatch =
      propertyType === 'All Properties' ||
      (p.property_type || '').toLowerCase().includes(propertyType.toLowerCase());

    let budgetMatch = true;

    const price = Number(p.price || 0);

    if (budget === 'Under 50 Lakhs') {
      budgetMatch = price <= 5000000;
    } else if (budget === '50 Lakhs - 1 Crore') {
      budgetMatch = price > 5000000 && price <= 10000000;
    } else if (budget === '1 Crore - 2 Crores') {
      budgetMatch = price > 10000000 && price <= 20000000;
    } else if (budget === 'Above 2 Crores') {
      budgetMatch = price > 20000000;
    }

    return searchMatch && typeMatch && budgetMatch;
  });

  // Submit customer enquiry
  async function submitEnquiry(e: React.FormEvent) {
    e.preventDefault();

    const enquiry = {
      id: Date.now().toString(),
      ...form,
      property_id: selectedProperty?.id || null,
      property_title: selectedProperty?.title || '',
      property_location: selectedProperty?.location || '',
      property_price: selectedProperty?.price || '',
      status: 'New',
      date: new Date().toLocaleString()
    };

    try {
      const existing = JSON.parse(
        localStorage.getItem('rep_enquiries') || '[]'
      );

      localStorage.setItem(
        'rep_enquiries',
        JSON.stringify([...existing, enquiry])
      );

      alert('Your enquiry submitted successfully!');

      setForm({
        name: '',
        email: '',
        phone: '',
        property_type: 'Residential',
        message: ''
      });

      setSelectedProperty(null);
    } catch (error) {
      console.error(error);
      alert('Unable to submit enquiry.');
    }
  }

  function logout() {
    localStorage.removeItem('rep_session');
    window.location.reload();
  }

  return (
    <>
      {/* NAVIGATION */}
      <header className="main-header">
        <a href="/" className="logo">
          RealEstate<span>Pro</span>
        </a>

        <nav className="main-nav">
          <a href="#properties">Buy</a>
          <a href="#properties">Rent</a>
          <a href="#properties">Commercial</a>
          <a href="#properties">Plots/Land</a>
          <a href="#properties">Projects</a>

          {session?.role === 'admin' ? (
            <a href="/admin" className="login-btn">
              Admin Panel
            </a>
          ) : session ? (
            <>
              <span>Welcome, {session.name}</span>
              <button onClick={logout}>Logout</button>
            </>
          ) : (
            <a href="/auth" className="login-btn">
              Sign In / Sign Up
            </a>
          )}
        </nav>
      </header>

      {/* HERO SECTION */}
      <section className="property-hero">
        <div className="hero-content">
          <span className="hero-label">
            YOUR PROPERTY, YOUR FUTURE
          </span>

          <h1>
            Find Your Perfect <span>Property</span>
          </h1>

          <p>
            Discover apartments, villas, houses and land
            for your dream investment.
          </p>

          {/* SEARCH BOX */}
          <div className="search-box">
            <div className="search-tabs">
              {['Buy', 'Rent', 'Commercial', 'Plots/Land'].map(tab => (
                <button
                  key={tab}
                  className={activeTab === tab ? 'active' : ''}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="search-fields">
              <input
                type="text"
                placeholder="Enter City, Locality or Project"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              <select
                value={propertyType}
                onChange={e => setPropertyType(e.target.value)}
              >
                <option>All Properties</option>
                <option>Residential</option>
                <option>Commercial</option>
                <option>Rental</option>
                <option>Plots</option>
              </select>

              <select
                value={budget}
                onChange={e => setBudget(e.target.value)}
              >
                <option>Any Budget</option>
                <option>Under 50 Lakhs</option>
                <option>50 Lakhs - 1 Crore</option>
                <option>1 Crore - 2 Crores</option>
                <option>Above 2 Crores</option>
              </select>

              <button
                className="search-button"
                onClick={() =>
                  document.getElementById('properties')?.scrollIntoView({
                    behavior: 'smooth'
                  })
                }
              >
                Search
              </button>
            </div>
          </div>

          <div className="hero-features">
            ✓ Verified Listings &nbsp;&nbsp;
            ✓ Trusted Brokers &nbsp;&nbsp;
            ✓ Easy Enquiry
          </div>
        </div>
      </section>

      {/* PROPERTY LIST */}
      <main>
        <section id="properties" className="properties-section">
          <div className="section-heading">
            <div>
              <h2>Explore Properties</h2>
              <p>Find the right property for your needs</p>
            </div>

            <span>{filteredProjects.length} Properties</span>
          </div>

          {loading ? (
            <p>Loading properties...</p>
          ) : filteredProjects.length === 0 ? (
            <div className="empty-properties">
              <h3>No Properties Found</h3>
              <p>Try another location or search filter.</p>
              <button onClick={() => { setSearch(''); setPropertyType('All Properties'); setBudget('Any Budget'); }}>Clear Filters</button>
            </div>
          ) : (
            <div className="property-grid">
              {filteredProjects.map((p, index) => (
                <article className="property-card" key={p.id}>
                  <div className="property-image">
                    <img
                      src={
                        p.image_url ||
                        p.image ||
                        fallbackImages[index % fallbackImages.length]
                      }
                      alt={p.title || 'Property'}
                      onError={e => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src =
                          fallbackImages[index % fallbackImages.length];
                      }}
                    />

                    <span className="sale-tag">
                      For Sale
                    </span>
                  </div>

                  <div className="property-details">
                    <h3>{p.title}</h3>

                    <p className="property-location">
                      📍 {p.location || 'Location not available'}
                    </p>

                    <p className="property-description">
                      {p.description || 'Beautiful property with excellent facilities.'}
                    </p>

                    <div className="property-meta">
                      <span>
                        {p.property_type || 'Residential'}
                      </span>
                    </div>

                    <div className="property-price">
                      ₹ {Number(p.price || 0).toLocaleString('en-IN')}
                    </div>

                    <button
                      className="contact-owner"
                      onClick={() => {
                        setSelectedProperty(p);
                        setForm(prev => ({ ...prev, property_type: p.property_type || 'Residential' }));
                      }}
                    >
                      Contact Owner
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* ABOUT */}
        <section id="about" className="about-section">
          <h2>Why Choose RealEstatePro?</h2>

          <div className="about-grid">
            <div>
              <h3>🏠 Verified Properties</h3>
              <p>Explore residential, commercial and land properties.</p>
            </div>

            <div>
              <h3>🤝 Trusted Brokers</h3>
              <p>Connect with real estate professionals.</p>
            </div>

            <div>
              <h3>📞 Easy Enquiry</h3>
              <p>Contact property owners and brokers easily.</p>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="contact-section">
          <h2>Interested in a Property?</h2>

          <p>
            Submit your enquiry. Our team will get in touch with you.
          </p>

          <form onSubmit={submitEnquiry}>
            <input
              placeholder="Your Name"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              required
            />

            <input
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
            />

            <input
              type="tel"
              placeholder="Phone Number"
              value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
              required
            />

            <select
              value={form.property_type}
              onChange={e =>
                setForm({ ...form, property_type: e.target.value })
              }
            >
              <option>Residential</option>
              <option>Commercial</option>
              <option>Rental</option>
              <option>Plots/Land</option>
            </select>

            <textarea
              placeholder="Your Message"
              value={form.message}
              onChange={e => setForm({ ...form, message: e.target.value })}
              required
            />

            <button type="submit">Submit Enquiry</button>
          </form>
        </section>
      </main>

      {/* CONTACT OWNER POPUP */}
      {selectedProperty && (
        <div className="enquiry-overlay">
          <div className="enquiry-popup">
            <button
              className="close-popup"
              onClick={() => setSelectedProperty(null)}
            >
              ✕
            </button>

            <h2>Contact Owner</h2>

            <h3>{selectedProperty.title}</h3>

            <p>
              📍 {selectedProperty.location}
            </p>

            <p>
              ₹ {Number(selectedProperty.price || 0).toLocaleString('en-IN')}
            </p>

            <form onSubmit={submitEnquiry}>
              <input
                placeholder="Your Name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
              />

              <input
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />

              <input
                type="tel"
                placeholder="Phone Number"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                required
              />

              <textarea
                placeholder="Your Message"
                value={form.message}
                onChange={e => setForm({ ...form, message: e.target.value })}
                required
              />

              <button type="submit">Send Enquiry</button>
            </form>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="main-footer">
        <h2>RealEstatePro</h2>

        <p>
          Find your dream property with trusted real estate professionals.
        </p>

        <p>© 2026 RealEstatePro. All Rights Reserved.</p>
      </footer>
    </>
  );
}
