import React, { useState, useEffect, useRef } from "react";
import "./reminderlist.css";
import { FaEdit, FaTrash, FaPlus } from "react-icons/fa";
import { useAuth } from "./contexts/AuthContext";
import { useLocation, useNavigate, Link } from "react-router-dom";
import homeIcon from "./images/home.png";
import { demoReminders } from "./demoData";
import img1 from "./images/img1.png";
import img2 from "./images/img2.png";
import img3 from "./images/img3.png";
import img4 from "./images/img4.png";
import img5 from "./images/img5.png";
import img6 from "./images/img6.png";
import img7 from "./images/img7.png";
import img8 from "./images/img8.png";

const ReminderList = () => {
  const { user, logout } = useAuth();
  const isAdminOrCaregiver = user?.userType === 'ADMIN' || user?.userType === 'CAREGIVER';
  const location = useLocation();
  const navigate = useNavigate();
  const viewedPatientName = location?.state?.viewedPatientName || null;
  const viewedPatientId = location?.state?.viewedPatientId || null;
  const [data, setData] = useState([]);
  const [expandedNoteId, setExpandedNoteId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [selectedDays, setSelectedDays] = useState([]);
  const [selectedTimes, setSelectedTimes] = useState([]);
  const [modal, setModal] = useState({ show: false, type: '', message: '', onConfirm: null });
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newReminder, setNewReminder] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    category: 'MEAL'
  });
  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState(null);
  const cardRefs = useRef([]);

  const images = [
    { src: img1, alt: "img1" },
    { src: img2, alt: "img2" },
    { src: img3, alt: "img3" },
    { src: img4, alt: "img4" },
    { src: img5, alt: "img5" },
    { src: img6, alt: "img6" },
    { src: img7, alt: "img7" },
    { src: img8, alt: "img8" },
  ];

  const labels = [
    "Måltider",
    "Medicinintag", 
    "Rörelse/Pauser",
    "Vila/Sömn",
    "Möte",
    "Dusch",
    "Städning",
    "Övrigt",
  ];

  const categoryMap = [
    'MEAL',
    'MEDICATION', 
    'EXERCISE',
    'REST',
    'MEETING',
    'SHOWER',
    'CLEANING',
    'OTHER'
  ];

  const days = ["Mån", "Tis", "Ons", "Tor", "Fre", "Lör", "Sön"];
  const categoryClassMap = {
    MEAL: "meal-card",
    MEDICATION: "medication-card",
    EXERCISE: "exercise-card",
    REST: "sleep-card",
    CLEANING: "cleaning-card",
    SHOWER: "shower-card",
    MEETING: "meeting-card",
    APPOINTMENT: "meeting-card",
    OTHER: "other-card"
  };
  const categoryToLabel = {
    MEAL: "Måltider",
    MEDICATION: "Medicinintag",
    EXERCISE: "Rörelse/Pauser",
    REST: "Vila/Sömn",
    MEETING: "Möte",
    SHOWER: "Dusch",
    CLEANING: "Städning",
    APPOINTMENT: "Läkarbesök",
    OTHER: "Övrigt",
  };

  // Load data from localStorage on component mount
  useEffect(() => {
    const storedData = localStorage.getItem('demo_reminders');
    if (storedData) {
      setData(JSON.parse(storedData));
    } else {
      // Initialize with demo data
      setData(demoReminders);
      localStorage.setItem('demo_reminders', JSON.stringify(demoReminders));
    }
  }, []);

  // Save data to localStorage whenever data changes
  useEffect(() => {
    if (data.length > 0) {
      localStorage.setItem('demo_reminders', JSON.stringify(data));
    }
  }, [data]);

  // Helper functions
  const extractCustomText = (note, category) => {
    if (category !== 'OTHER' || !note) {
      return { customText: null, remainingNote: note };
    }
    
    const match = note.match(/^\*([^*]+)\*(.*)$/);
    if (match) {
      return {
        customText: match[1],
        remainingNote: match[2] || null
      };
    }
    
    return { customText: null, remainingNote: note };
  };

  const getCategoryDisplay = (reminder) => {
    const { customText } = extractCustomText(reminder.note, reminder.category);
    if (customText) {
      return customText;
    }
    return categoryToLabel[reminder.category] || reminder.category;
  };

  const getNoteDisplay = (reminder) => {
    const { remainingNote } = extractCustomText(reminder.note, reminder.category);
    return remainingNote;
  };

  const normalizeDaysForDisplay = (days) => {
    const shortToFull = {
      Mån: "Måndag",
      Tis: "Tisdag", 
      Ons: "Onsdag",
      Tor: "Torsdag",
      Fre: "Fredag",
      Lör: "Lördag",
      Sön: "Söndag",
    };
    
    return days.map(day => {
      if (shortToFull[day]) {
        return shortToFull[day];
      }
      return day;
    });
  };

  // Modal helper functions
  const showModal = (type, message, onConfirm = null) => {
    setModal({ show: true, type, message, onConfirm });
  };

  const hideModal = () => {
    setModal({ show: false, type: '', message: '', onConfirm: null });
  };

  const handleModalConfirm = () => {
    if (modal.onConfirm) {
      modal.onConfirm();
    }
    hideModal();
  };

  const onceReminders = data.filter((r) => r.type === "once");
  const recurringReminders = data.filter((r) => r.type === "recurring");
  const currentReminder = data.find((r) => r.id === editingId);

  // Sync card heights
  useEffect(() => {
    if (cardRefs.current.length === 0) return;
    const heights = cardRefs.current.map((r) => r?.offsetHeight || 0);
    const maxHeight = Math.max(...heights);
    cardRefs.current.forEach((r) => {
      if (r) r.style.height = `${maxHeight}px`;
    });
  }, [data, window.innerWidth]);

  // Map days for editing recurring reminders
  useEffect(() => {
    if (!currentReminder || currentReminder.type !== "recurring") {
      setSelectedDays([]);
      setSelectedTimes([]);
      return;
    }

    const fullToShort = {
      Måndag: "Mån",
      Tisdag: "Tis",
      Onsdag: "Ons",
      Torsdag: "Tor",
      Fredag: "Fre",
      Lördag: "Lör",
      Söndag: "Sön",
    };

    const daysArray = Array.isArray(currentReminder.days)
      ? currentReminder.days
      : currentReminder.days.split(",").map((d) => d.trim());

    const mappedDays = daysArray.map((day) => {
      if (["Mån", "Tis", "Ons", "Tor", "Fre", "Lör", "Sön"].includes(day)) {
        return day;
      }
      return fullToShort[day];
    }).filter(Boolean);

    setSelectedDays(mappedDays);
    setSelectedTimes(currentReminder.times || []);
  }, [editingId]);

  // Helper functions
  const formatDate = (iso) => new Date(iso).toLocaleDateString("sv-SE");
  const formatTime = (iso) =>
    new Date(iso).toLocaleTimeString("sv-SE", {
      hour: "2-digit",
      minute: "2-digit",
    });
  const toggleNote = (id) =>
    setExpandedNoteId((prev) => (prev === id ? null : id));
  const toggleDay = (day) =>
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  const updateTime = (idx, val) =>
    setSelectedTimes((prev) => {
      const arr = [...prev];
      arr[idx] = val;
      return arr;
    });
  const removeTime = (idx) =>
    setSelectedTimes((prev) => prev.filter((_, i) => i !== idx));
  const addTime = () => setSelectedTimes((prev) => [...prev, ""]);

  // Delete handlers
  const handleDeleteOnce = async (id) => {
    const rem = data.find((r) => r.id === id);
    const confirmMessage = `Ta bort enstaka påminnelse?\n\nKategori: ${
      getCategoryDisplay(rem)
    }\nDatum: ${formatDate(rem.dateTime)}\nTid: ${formatTime(
      rem.dateTime
    )}\n${getNoteDisplay(rem) || ""}`;

    const performDelete = () => {
      setData((prev) => prev.filter((r) => r.id !== id));
      showModal('success', 'Påminnelse har tagits bort!');
    };

    showModal('confirm', confirmMessage, performDelete);
  };

  const handleDeleteRecurring = async (id) => {
    const rem = data.find((r) => r.id === id);
    const confirmMessage = `Ta bort återkommande påminnelse?\n\nKategori: ${
      getCategoryDisplay(rem)
    }\nDagar: ${normalizeDaysForDisplay(rem.days).join(", ")}\nTider: ${rem.times.join(", ")}\n${
      getNoteDisplay(rem) || ""
    }`;

    const performDelete = () => {
      setData((prev) => prev.filter((r) => r.id !== id));
      showModal('success', 'Påminnelse har tagits bort!');
    };

    showModal('confirm', confirmMessage, performDelete);
  };

  // Edit handlers
  const handleEditSubmit = (e, id) => {
    e.preventDefault();
    const form = e.target;
    const updatedReminder = {
      id,
      type: "once",
      category: currentReminder.category,
      dateTime: `${form.date.value}T${form.time.value}:00+02:00`,
      note: form.note.value,
    };

    setData((prev) => prev.map((r) => (r.id === id ? updatedReminder : r)));
    setEditingId(null);
    showModal('success', 'Påminnelse har uppdaterats!');
  };

  const handleRecurringSubmit = (e, id) => {
    e.preventDefault();
    const shortToFull = {
      Mån: "Måndag",
      Tis: "Tisdag",
      Ons: "Onsdag",
      Tor: "Torsdag",
      Fre: "Fredag",
      Lör: "Lördag",
      Sön: "Söndag",
    };
    const updatedReminder = {
      id,
      type: "recurring",
      category: currentReminder.category,
      days: selectedDays.map((s) => shortToFull[s]),
      times: selectedTimes.filter((t) => t),
      note: e.target.note.value,
    };

    setData((prev) => prev.map((r) => (r.id === id ? updatedReminder : r)));
    setEditingId(null);
    showModal('success', 'Påminnelse har uppdaterats!');
  };

  // Handle category image click
  const handleCategoryClick = (index) => {
    setSelectedCategoryIndex(index);
    setNewReminder({...newReminder, category: categoryMap[index]});
  };

  // Create new reminder
  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const newId = Math.max(...data.map(r => r.id), 0) + 1;
    
    // Convert simplified date selection to actual date
    const today = new Date();
    let targetDate = new Date(today);
    
    switch (form.date.value) {
      case 'today':
        targetDate = new Date(today);
        break;
      case 'tomorrow':
        targetDate = new Date(today);
        targetDate.setDate(today.getDate() + 1);
        break;
      case 'day-after-tomorrow':
        targetDate = new Date(today);
        targetDate.setDate(today.getDate() + 2);
        break;
      case 'next-week':
        targetDate = new Date(today);
        targetDate.setDate(today.getDate() + 7);
        break;
      default:
        targetDate = new Date(today);
    }
    
    const dateString = targetDate.toISOString().split('T')[0];
    
    const reminder = {
      id: newId,
      type: 'once',
      category: form.category.value,
      dateTime: `${dateString}T${form.time.value}:00+02:00`,
      note: `${form.title.value} - ${form.description.value}`,
      userId: user.id,
      createdBy: user.id
    };

    setData((prev) => [...prev, reminder]);
    setShowCreateForm(false);
    setNewReminder({
      title: '',
      description: '',
      date: '',
      time: '',
      category: 'MEAL'
    });
    showModal('success', 'Ny påminnelse har skapats!');
  };

  return (
    <div className="reminder-page">
      {/* Top header bar with user info and logout */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'flex-start',
        marginBottom: '20px', 
        padding: '12px 0',
        borderBottom: '1px solid #e0e0e0'
      }}>
        {/* User info and patient info */}
        <div style={{ 
          backgroundColor: 'rgba(255,255,255,0.95)', 
          padding: '12px 16px', 
          borderRadius: '8px', 
          fontSize: '14px', 
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)', 
          border: '1px solid #e0e0e0',
          maxWidth: '70%'
        }}>
          <div>
            <span className="text-muted">Inloggad som: </span>
            <strong style={{ color: '#316e70' }}>{user?.displayName || user?.email}</strong>
            <span className="badge bg-primary ms-2" style={{ fontSize: '11px' }}>{user?.userType}</span>
          </div>
          {viewedPatientName && (
            <div style={{ marginTop: '8px', padding: '6px 8px', backgroundColor: '#e8f4f8', borderRadius: '4px', border: '1px solid #316e70' }}>
              <strong style={{ color: '#316e70', fontSize: '14px' }}>👤 Patient: {viewedPatientName}</strong>
            </div>
          )}
        </div>

        {/* Logout button */}
        {isAdminOrCaregiver && (
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="btn btn-outline-danger btn-sm"
            style={{ marginTop: '4px' }}
          >
            Logout
          </button>
        )}
      </div>

      <h1 className="reminder-title">Påminnelselista</h1>

      {/* Patient context banner */}
      {viewedPatientName && (
        <div style={{ 
          textAlign: 'center', 
          margin: '0 auto 40px auto', 
          padding: '12px 24px', 
          backgroundColor: '#e8f4f8', 
          border: '2px solid #316e70', 
          borderRadius: '8px', 
          maxWidth: '600px',
          fontSize: '16px',
          fontWeight: '600',
          color: '#316e70'
        }}>
          📝 Du tittar på påminnelser för: <strong>{viewedPatientName}</strong>
        </div>
      )}

      {/* Create new reminder button - only for caregivers */}
      {user?.userType === 'CAREGIVER' && (
        <div style={{ marginBottom: '20px', textAlign: 'center' }}>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn btn-primary"
            style={{ 
              backgroundColor: '#667eea', 
              border: 'none', 
              padding: '12px 24px',
              borderRadius: '8px',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600'
            }}
          >
            <FaPlus style={{ marginRight: '8px' }} />
            Skapa ny påminnelse
          </button>
        </div>
      )}

      {/* Enstaka */}
      <section className="reminder-section">
        <h2>Enstaka påminnelser</h2>
        {onceReminders.map((rem, i) => (
          <div
            key={rem.id}
            ref={(el) => (cardRefs.current[i] = el)}
            className={`reminder-card ${categoryClassMap[rem.category]}`}
          >
            <div className="reminder-header">
              <h3>{getCategoryDisplay(rem)}</h3>
            </div>
            <div className="reminder-body">
              <div className="reminder-info">
                <p>
                  <strong>Datum:</strong> {formatDate(rem.dateTime)}
                </p>
                <p>
                  <strong>Tid:</strong> {formatTime(rem.dateTime)}
                </p>
                {getNoteDisplay(rem) && (
                  <p>
                    <strong>Notering:</strong>{" "}
                    {expandedNoteId === rem.id || getNoteDisplay(rem).length < 80
                      ? getNoteDisplay(rem)
                      : getNoteDisplay(rem).slice(0, 80) + "... "}
                    {getNoteDisplay(rem).length >= 80 && (
                      <span
                        className="toggle-note"
                        onClick={() => toggleNote(rem.id)}
                      >
                        {expandedNoteId === rem.id ? "Visa mindre" : "Visa mer"}
                      </span>
                    )}
                  </p>
                )}
              </div>
              {user?.userType === 'CAREGIVER' && (
                <div className="reminder-actions">
                  <FaEdit 
                    onClick={() => setEditingId(rem.id)} 
                    title="Redigera påminnelse"
                    aria-label="Redigera påminnelse"
                    role="button"
                    tabIndex={0}
                    style={{ cursor: 'pointer' }}
                  />
                  <FaTrash 
                    onClick={() => handleDeleteOnce(rem.id)} 
                    title="Ta bort påminnelse"
                    aria-label="Ta bort påminnelse"
                    role="button"
                    tabIndex={0}
                    style={{ cursor: 'pointer' }}
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* Återkommande */}
      <section className="reminder-section">
        <h2>Återkommande påminnelser</h2>
        {recurringReminders.map((rem, i) => (
          <div
            key={rem.id}
            ref={(el) => (cardRefs.current[onceReminders.length + i] = el)}
            className={`reminder-card ${categoryClassMap[rem.category]}`}
          >
            <div className="reminder-header">
              <h3>{getCategoryDisplay(rem)}</h3>
            </div>
            <div className="reminder-body">
              <div className="reminder-info">
                <p>
                  <strong>Dagar:</strong> {normalizeDaysForDisplay(rem.days).join(", ")}
                </p>
                <p>
                  <strong>Tider:</strong> {rem.times.join(", ")}
                </p>
                {getNoteDisplay(rem) && (
                  <p>
                    <strong>Notering:</strong> {getNoteDisplay(rem)}
                  </p>
                )}
              </div>
              {user?.userType === 'CAREGIVER' && (
                <div className="reminder-actions">
                  <FaEdit 
                    onClick={() => setEditingId(rem.id)} 
                    title="Redigera påminnelse"
                    aria-label="Redigera påminnelse"
                    role="button"
                    tabIndex={0}
                    style={{ cursor: 'pointer' }}
                  />
                  <FaTrash 
                    onClick={() => handleDeleteRecurring(rem.id)} 
                    title="Ta bort påminnelse"
                    aria-label="Ta bort påminnelse"
                    role="button"
                    tabIndex={0}
                    style={{ cursor: 'pointer' }}
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </section>

          {/* Create new reminder form */}
          {showCreateForm && (
            <>
              <div className="form-overlay" onClick={() => setShowCreateForm(false)} />
              <div className="edit-form-container fixed-form">
                <h3>Skapa ny påminnelse</h3>
                <form onSubmit={handleCreateSubmit}>
                  {/* Title */}
                  <div className="form-row">
                    <label htmlFor="title">Titel:</label>
                    <input
                      id="title"
                      name="title"
                      type="text"
                      value={newReminder.title}
                      onChange={(e) => setNewReminder({...newReminder, title: e.target.value})}
                      placeholder="T.ex. Ta medicin"
                      required
                    />
                  </div>

                  {/* Description */}
                  <div className="form-row">
                    <label htmlFor="description">Beskrivning:</label>
                    <input
                      id="description"
                      name="description"
                      type="text"
                      value={newReminder.description}
                      onChange={(e) => setNewReminder({...newReminder, description: e.target.value})}
                      placeholder="T.ex. Morgonmedicin"
                      required
                    />
                  </div>

                  {/* Category */}
                  <div className="form-row">
                    <label>Kategori:</label>
                    <div className="image-grid">
                      <div className="row row-spacing">
                        {images.map((image, index) => {
                          const isSelected = selectedCategoryIndex === index;
                          const isDisabled = selectedCategoryIndex !== null && !isSelected;

                          return (
                            <div key={index} className="col-lg-3 col-md-6">
                              <div
                                className={`image-wrapper ${isDisabled ? "disabled" : ""}`}
                                onClick={() => handleCategoryClick(index)}
                              >
                                <img src={image.src} alt={labels[index]} className="image" />
                                <label
                                  className={`image-label ${isSelected ? "visible" : ""}`}
                                >
                                  {labels[index]}
                                </label>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Date and time */}
                  <div className="form-row two-columns">
                    <div className="form-group">
                      <label htmlFor="date">Datum:</label>
                      <select
                        id="date"
                        name="date"
                        value={newReminder.date}
                        onChange={(e) => setNewReminder({...newReminder, date: e.target.value})}
                        required
                      >
                        <option value="">Välj dag</option>
                        <option value="today">Idag</option>
                        <option value="tomorrow">Imorgon</option>
                        <option value="day-after-tomorrow">Övermorgon</option>
                        <option value="next-week">Nästa vecka</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label htmlFor="time">Tid:</label>
                      <select
                        id="time"
                        name="time"
                        value={newReminder.time}
                        onChange={(e) => setNewReminder({...newReminder, time: e.target.value})}
                        required
                      >
                        <option value="">Välj tid</option>
                        <option value="08:00">🌅 Morgon (8:00)</option>
                        <option value="12:00">🍽️ Lunch (12:00)</option>
                        <option value="18:00">🍽️ Middag (18:00)</option>
                        <option value="21:00">🌙 Kväll (21:00)</option>
                        <option value="22:00">💤 Läggdags (22:00)</option>
                      </select>
                    </div>
                  </div>

                  <div className="button-row">
                    <button type="submit">Skapa</button>
                    <button type="button" onClick={() => setShowCreateForm(false)}>
                      Avbryt
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}

      {/* Edit forms for existing reminders */}
      {currentReminder?.type === "once" && (
        <>
          <div className="form-overlay" onClick={() => setEditingId(null)} />
          <div className="edit-form-container fixed-form">
            <form onSubmit={(e) => handleEditSubmit(e, currentReminder.id)}>
              <div className="form-row two-columns">
                <div className="form-group">
                  <label htmlFor="date">Datum:</label>
                  <input
                    id="date"
                    name="date"
                    type="date"
                    defaultValue={currentReminder.dateTime.slice(0, 10)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="time">Tid:</label>
                  <input
                    id="time"
                    name="time"
                    type="time"
                    defaultValue={currentReminder.dateTime.slice(11, 16)}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <label htmlFor="note">Notering:</label>
                <input
                  id="note"
                  name="note"
                  type="text"
                  defaultValue={getNoteDisplay(currentReminder)}
                  placeholder="Redigera notering"
                />
              </div>
              <div className="button-row">
                <button type="submit">Spara</button>
                <button type="button" onClick={() => setEditingId(null)}>
                  Avbryt
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      {currentReminder?.type === "recurring" && (
        <>
          <div className="form-overlay" onClick={() => setEditingId(null)} />
          <div className="edit-form-container fixed-form">
            <form onSubmit={(e) => handleRecurringSubmit(e, currentReminder.id)}>
              <div className="form-row">
                <label>Dagar:</label>
                <div className="day-selector">
                  {days.map((day) => (
                    <button
                      key={day}
                      type="button"
                      className={`day-button ${
                        selectedDays.includes(day) ? "selected" : ""
                      }`}
                      onClick={() => toggleDay(day)}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-row">
                <label>Tider:</label>
                <div className="time-list">
                  {selectedTimes.map((time, idx) => (
                    <div key={idx} className="time-entry">
                      <input
                        type="time"
                        value={time}
                        onChange={(e) => updateTime(idx, e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => removeTime(idx)}
                        title="Ta bort tid"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="add-time-button"
                    onClick={addTime}
                  >
                    + Lägg till tid
                  </button>
                </div>
              </div>
              <div className="form-row">
                <label htmlFor="note">Notering:</label>
                <input
                  id="note"
                  name="note"
                  type="text"
                  defaultValue={getNoteDisplay(currentReminder)}
                  placeholder="Redigera notering"
                />
              </div>
              <div className="button-row">
                <button type="submit">OK</button>
                <button type="button" onClick={() => setEditingId(null)}>
                  Avbryt
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      <div className="row mt-5">
        <div className="col-12 d-flex justify-content-center">
          {isAdminOrCaregiver && !viewedPatientName ? (
            <img src={homeIcon} alt="Hem (otillgänglig)" className="disabled-home" title="Inte tillgänglig för administratörer eller vårdgivare" aria-label="Hem (otillgänglig för administratörer eller vårdgivare)" style={{ width: "80px" }} />
          ) : (
            <Link to="/" state={location.state}>
              <img
                src={homeIcon}
                alt="Tillbaka till startsidan"
                style={{ width: "80px", cursor: "pointer" }}
              />
            </Link>
          )}
        </div>
      </div>

      {/* Modal */}
      {modal.show && (
        <>
          <div className="modal-overlay" onClick={modal.type !== 'confirm' ? hideModal : undefined} />
          <div className="modal-container">
            <div className="modal-content">
              <div className="modal-header">
                {modal.type === 'confirm' && (
                  <h3>Bekräfta</h3>
                )}
                {modal.type === 'success' && (
                  <h3 style={{ color: '#28a745' }}>✓ Klart!</h3>
                )}
                {modal.type === 'error' && (
                  <h3 style={{ color: '#dc3545' }}>⚠ Fel</h3>
                )}
              </div>
              
              <div className="modal-body">
                <p style={{ 
                  whiteSpace: 'pre-line', 
                  lineHeight: '1.5',
                  margin: '0 0 20px 0'
                }}>
                  {modal.message}
                </p>
              </div>

              <div className="modal-footer">
                {modal.type === 'confirm' ? (
                  <>
                    <button 
                      type="button" 
                      className="modal-btn modal-btn-secondary"
                      onClick={hideModal}
                    >
                      Avbryt
                    </button>
                    <button 
                      type="button" 
                      className="modal-btn modal-btn-danger"
                      onClick={handleModalConfirm}
                    >
                      Ta bort
                    </button>
                  </>
                ) : (
                  <button 
                    type="button" 
                    className="modal-btn modal-btn-primary"
                    onClick={hideModal}
                  >
                    OK
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ReminderList;