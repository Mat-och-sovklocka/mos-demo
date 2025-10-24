import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import homeIcon from './images/home.png';
import './UserSettings.css';

export default function UserSettings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Prevent residents from accessing this page
  if (user?.userType === 'RESIDENT') {
    navigate('/');
    return null;
  }

  // Demo user management state
  const [residents, setResidents] = useState([]);
  const [selectedResident, setSelectedResident] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newResident, setNewResident] = useState({
    name: '',
    email: '',
    phone: ''
  });
  const [message, setMessage] = useState(null);

  // Load residents from localStorage on component mount
  useEffect(() => {
    const storedResidents = localStorage.getItem('demo_residents');
    if (storedResidents) {
      setResidents(JSON.parse(storedResidents));
    } else {
      // Initialize with Anna as the default resident
      const defaultResidents = [
        {
          id: 1,
          name: 'Anna',
          email: 'anna@demo.com',
          phone: '070-123 45 67',
          assignedCaregiver: user?.id
        }
      ];
      setResidents(defaultResidents);
      localStorage.setItem('demo_residents', JSON.stringify(defaultResidents));
    }
  }, [user?.id]);

  // Save residents to localStorage whenever residents change
  useEffect(() => {
    if (residents.length > 0) {
      localStorage.setItem('demo_residents', JSON.stringify(residents));
    }
  }, [residents]);

  // Create new resident
  const handleCreateResident = (e) => {
    e.preventDefault();
    if (!newResident.name || !newResident.email) {
      setMessage({ type: 'error', text: 'Namn och e-post krävs.' });
      return;
    }

    const newId = Math.max(...residents.map(r => r.id), 0) + 1;
    const resident = {
      id: newId,
      name: newResident.name,
      email: newResident.email,
      phone: newResident.phone,
      assignedCaregiver: user?.id
    };

    setResidents(prev => [...prev, resident]);
    setNewResident({ name: '', email: '', phone: '' });
    setShowCreateForm(false);
    setMessage({ type: 'success', text: 'Ny boende skapad!' });
  };

  // Delete resident
  const handleDeleteResident = (residentId) => {
    if (window.confirm('Är du säker på att du vill ta bort denna boende?')) {
      setResidents(prev => prev.filter(r => r.id !== residentId));
      if (selectedResident?.id === residentId) {
        setSelectedResident(null);
      }
      setMessage({ type: 'success', text: 'Boende borttagen!' });
    }
  };

  // Navigate to resident's reminders
  const navigateToResident = (resident) => {
    navigate('/Reminderlist', {
      state: {
        viewedPatientName: resident.name,
        viewedPatientId: resident.id
      }
    });
  };

  return (
    <div>
      {/* Logout button */}
      <div style={{ position: 'fixed', top: 12, right: 12, zIndex: 2000 }}>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="btn btn-outline-danger btn-sm"
        >
          Logout
        </button>
      </div>

      <h1 className="reminder-title">Användarinställningar</h1>

      {!user && (
        <p className="empty-message">Inloggning krävs för att visa och ändra inställningar.</p>
      )}

      {user && (
        <section className="preference-boxes user-settings-grid" style={{ position: 'relative', paddingBottom: '6rem' }}>
          
          {/* Left column - Resident details */}
          <div className="left-column">
            <div className="form-card">
              <h2 className="form-title">Bodetaljer</h2>
              {selectedResident ? (
                <div className="kost-form">
                  <div className="column">
                    <label className="form-title">Namn</label>
                    <div className="tag-input" style={{ backgroundColor: '#f8f9fa' }}>
                      {selectedResident.name}
                    </div>
                  </div>
                  <div className="column">
                    <label className="form-title">E-post</label>
                    <div className="tag-input" style={{ backgroundColor: '#f8f9fa' }}>
                      {selectedResident.email}
                    </div>
                  </div>
                  <div className="column">
                    <label className="form-title">Telefon</label>
                    <div className="tag-input" style={{ backgroundColor: '#f8f9fa' }}>
                      {selectedResident.phone}
                    </div>
                  </div>
                  <div className="user-settings-buttons">
                    <button 
                      type="button" 
                      className="submit-button"
                      onClick={() => navigateToResident(selectedResident)}
                    >
                      Hantera påminnelser
                    </button>
                    <button 
                      type="button" 
                      className="submit-button"
                      onClick={() => handleDeleteResident(selectedResident.id)}
                      style={{ backgroundColor: '#dc3545' }}
                    >
                      Ta bort
                    </button>
                    <button 
                      type="button" 
                      className="submit-button"
                      onClick={() => setSelectedResident(null)}
                    >
                      Avbryt
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-muted">Klicka på en boende i listan för att visa detaljer.</div>
              )}
            </div>
          </div>

          {/* Right column - Residents list */}
          <div className="right-column">
            <div className="form-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 className="form-title">Mina boende</h2>
                <div>
                  <button 
                    className="submit-button" 
                    onClick={() => {
                      setSelectedResident(null);
                      setShowCreateForm(true);
                    }}
                  >
                    Ny boende
                  </button>
                </div>
              </div>
              
              <div style={{ marginTop: '0.5rem' }}>
                {residents.length > 0 ? (
                  residents.map((resident) => (
                    <div 
                      key={resident.id} 
                      className="user-item" 
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedResident(resident)}
                    >
                      <span style={{ textDecoration: 'underline' }}>
                        {resident.name}
                      </span>
                      <span className="text-muted" style={{ marginLeft: '0.5rem' }}>
                        {resident.email}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-muted">Inga boende tilldelade.</div>
                )}
              </div>
            </div>
          </div>

          {/* Create new resident form */}
          {showCreateForm && (
            <div className="left-column">
              <div className="form-card" style={{ marginTop: '1rem' }}>
                <h3 className="form-title">Skapa ny boende</h3>
                <form onSubmit={handleCreateResident} className="kost-form">
                  <div className="column">
                    <label className="form-title">Namn</label>
                    <input 
                      className="tag-input" 
                      value={newResident.name} 
                      onChange={(e) => setNewResident({...newResident, name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="column">
                    <label className="form-title">E-post</label>
                    <input 
                      className="tag-input" 
                      type="email" 
                      value={newResident.email} 
                      onChange={(e) => setNewResident({...newResident, email: e.target.value})}
                      required
                    />
                  </div>
                  <div className="column">
                    <label className="form-title">Telefon</label>
                    <input 
                      className="tag-input" 
                      type="tel" 
                      value={newResident.phone} 
                      onChange={(e) => setNewResident({...newResident, phone: e.target.value})}
                    />
                  </div>
                  <div className="user-settings-buttons">
                    <button 
                      type="submit" 
                      className="submit-button"
                      disabled={!newResident.name || !newResident.email}
                    >
                      Skapa boende
                    </button>
                    <button 
                      type="button" 
                      className="submit-button" 
                      onClick={() => {
                        setShowCreateForm(false);
                        setNewResident({ name: '', email: '', phone: '' });
                        setMessage(null);
                      }}
                    >
                      Avbryt
                    </button>
                  </div>
                  {message && (
                    <div className={`message ${message.type}`} style={{ marginTop: '0.5rem' }}>
                      {message.text}
                    </div>
                  )}
                </form>
              </div>
            </div>
          )}

          {/* Home icon */}
          <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', bottom: '12px' }}>
            <img 
              src={homeIcon} 
              alt="Hem (otillgänglig)" 
              className="disabled-home" 
              title="Inte tillgänglig för vårdgivare" 
              style={{ width: '64px' }} 
            />
          </div>
        </section>
      )}
    </div>
  );
}