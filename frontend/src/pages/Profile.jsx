import { useEffect, useState } from 'react';
import '../styles/profile.css';

const DEFAULT_PROFILE = {
  name: '',
  email: '',
  phone: '',
  occupation: 'Student',
  location: '',
};

function getLoginUser() {
  try {
    return JSON.parse(
      sessionStorage.getItem('finwise-auth-user') || 'null'
    );
  } catch {
    return null;
  }
}

function getProfileKey(user) {
  const identifier = user?.email || user?.id || user?._id || 'default';
  return `finwise-profile-${String(identifier).toLowerCase()}`;
}

function getInitialProfile() {
  const user = getLoginUser();

  const loginDetails = {
    ...DEFAULT_PROFILE,
    name: user?.name || '',
    email: user?.email || '',
  };

  try {
    const saved = localStorage.getItem(getProfileKey(user));

    if (saved) {
      return {
        ...loginDetails,
        ...JSON.parse(saved),
        email: loginDetails.email || JSON.parse(saved).email || '',
      };
    }

    // Migrate the previous profile for the current logged-in user.
    const oldProfile = localStorage.getItem('finwise-profile');

    if (oldProfile) {
      const parsed = JSON.parse(oldProfile);

      return {
        ...loginDetails,
        ...parsed,
        email: loginDetails.email || parsed.email || '',
      };
    }
  } catch (error) {
    console.error('Unable to load profile:', error);
  }

  return loginDetails;
}

function Profile() {
  const [profile, setProfile] = useState(getInitialProfile);
  const [form, setForm] = useState(getInitialProfile);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');

  const loginUser = getLoginUser();
  const profileKey = getProfileKey(loginUser);

  useEffect(() => {
    const updatedProfile = getInitialProfile();
    setProfile(updatedProfile);
    setForm(updatedProfile);
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSave = (event) => {
    event.preventDefault();

    try {
      const updatedProfile = {
        ...form,
        email: loginUser?.email || profile.email,
      };

      localStorage.setItem(
        profileKey,
        JSON.stringify(updatedProfile)
      );

      setProfile(updatedProfile);
      setForm(updatedProfile);
      setEditing(false);
      setMessage('Profile updated successfully!');

      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Unable to save profile:', error);
      setMessage('Unable to save profile. Please try again.');
    }
  };

  const handleCancel = () => {
    setForm(profile);
    setEditing(false);
    setMessage('');
  };

  const handleEdit = () => {
    setForm(profile);
    setEditing(true);
    setMessage('');
  };

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <div>
          <span className="profile-eyebrow">
            ACCOUNT MANAGEMENT
          </span>

          <h1>My Profile</h1>

          <p>
            Manage your personal information and account details.
          </p>
        </div>

        {!editing && (
          <button
            type="button"
            className="profile-edit-btn"
            onClick={handleEdit}
          >
            ✎ Edit Profile
          </button>
        )}
      </div>

      {message && (
        <div className="profile-success">
          {message}
        </div>
      )}

      <div className="profile-layout">
        <section className="profile-card profile-overview">
          <div className="profile-avatar">
            {profile.name?.charAt(0).toUpperCase() || 'U'}
          </div>

          <h2>{profile.name || 'Your Name'}</h2>

          <p>{profile.email || 'Email not available'}</p>

          <span className="profile-status">
            Active Account
          </span>

          <div className="profile-overview-divider" />

          <div className="profile-overview-item">
            <span>Occupation</span>
            <strong>{profile.occupation || 'Not added'}</strong>
          </div>

          <div className="profile-overview-item">
            <span>Location</span>
            <strong>{profile.location || 'Not added'}</strong>
          </div>
        </section>

        <section className="profile-card profile-details">
          <div className="profile-section-heading">
            <div>
              <h2>Personal Information</h2>

              <p>
                Keep your account information up to date.
              </p>
            </div>

            {editing && (
              <span className="profile-editing-label">
                Editing
              </span>
            )}
          </div>

          <form onSubmit={handleSave}>
            <div className="profile-form-grid">
              <div className="profile-field">
                <label htmlFor="profile-name">
                  Full Name
                </label>

                <input
                  id="profile-name"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  disabled={!editing}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-email">
                  Login Email Address
                </label>

                <input
                  id="profile-email"
                  type="email"
                  name="email"
                  value={form.email}
                  disabled
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-phone">
                  Phone Number
                </label>

                <input
                  id="profile-phone"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-occupation">
                  Occupation
                </label>

                <input
                  id="profile-occupation"
                  type="text"
                  name="occupation"
                  value={form.occupation}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Enter occupation"
                />
              </div>

              <div className="profile-field profile-full-width">
                <label htmlFor="profile-location">
                  Location
                </label>

                <input
                  id="profile-location"
                  type="text"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Enter location"
                />
              </div>
            </div>

            <div className="profile-form-actions">
              {editing ? (
                <>
                  <button
                    type="button"
                    className="profile-cancel-btn"
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="profile-save-btn"
                  >
                    ✓ Save Changes
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="profile-save-btn"
                  onClick={handleEdit}
                >
                  ✎ Edit Personal Information
                </button>
              )}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Profile;
