const API_BASE_URL = 'http://localhost:5000/api';
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || 'null');

// Protect route: redirect to login if not authenticated
if (!token || !user) {
  window.location.href = 'login.html';
}

document.getElementById('welcome-user').textContent = `Hello, ${user.fullName}`;

const dashAlert = document.getElementById('dash-alert');
const serviceSelect = document.getElementById('serviceSelect');
const serviceDesc = document.getElementById('service-desc');
const timeSlotSelect = document.getElementById('timeSlot');
const bookingDateInput = document.getElementById('bookingDate');
const bookingsList = document.getElementById('bookings-list');

let servicesData = [];

// Set minimum selectable date to today
const today = new Date().toISOString().split('T')[0];
bookingDateInput.setAttribute('min', today);

function showDashAlert(message, type) {
  dashAlert.textContent = message;
  dashAlert.className = `alert ${type}`;
  setTimeout(() => {
    dashAlert.className = 'alert hidden';
  }, 4500);
}

// Logout handler
document.getElementById('logout-btn').addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
});

// Load available services & time slots
async function loadServices() {
  try {
    const res = await fetch(`${API_BASE_URL}/bookings/services`);
    const data = await res.json();

    servicesData = data.services || [];
    serviceSelect.innerHTML = '<option value="">-- Choose a Service --</option>';
    servicesData.forEach((srv) => {
      const opt = document.createElement('option');
      opt.value = srv.id;
      opt.textContent = `${srv.name} ($${srv.price} • ${srv.duration})`;
      serviceSelect.appendChild(opt);
    });

    timeSlotSelect.innerHTML = '<option value="">-- Choose Time --</option>';
    (data.timeSlots || []).forEach((slot) => {
      const opt = document.createElement('option');
      opt.value = slot;
      opt.textContent = slot;
      timeSlotSelect.appendChild(opt);
    });
  } catch (error) {
    showDashAlert('Failed to load services. Make sure backend server is running.', 'error');
  }
}

serviceSelect.addEventListener('change', () => {
  const selected = servicesData.find((s) => s.id === serviceSelect.value);
  serviceDesc.textContent = selected ? selected.description : '';
});

// Load client's bookings for Status Tracker
async function loadMyBookings() {
  try {
    const res = await fetch(`${API_BASE_URL}/bookings/my`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.message || 'Could not fetch bookings');

    const bookings = data.bookings || [];
    document.getElementById('stat-total').textContent = bookings.length;
    document.getElementById('stat-pending').textContent = bookings.filter((b) => b.status === 'Pending').length;
    document.getElementById('stat-confirmed').textContent = bookings.filter((b) => b.status === 'Confirmed').length;

    if (bookings.length === 0) {
      bookingsList.innerHTML = '<p class="empty-state">No appointments yet. Book your first service on the left!</p>';
      return;
    }

    bookingsList.innerHTML = bookings
      .map(
        (b) => `
      <div class="booking-card">
        <div class="booking-info">
          <h4>${b.serviceName} ($${b.price})</h4>
          <p class="booking-meta">
            <i class="fa fa-calendar"></i> ${b.bookingDate} &nbsp;|&nbsp;
            <i class="fa fa-clock"></i> ${b.timeSlot}
          </p>
          ${b.notes ? `<p class="booking-meta" style="margin-top:4px;">Note: ${b.notes}</p>` : ''}
        </div>
        <div class="booking-actions">
          <span class="badge ${b.status}">${b.status}</span>
          ${
            b.status === 'Pending'
              ? `<button type="button" class="cancel-btn" onclick="cancelBooking('${b._id}')">Cancel</button>`
              : ''
          }
        </div>
      </div>
    `
      )
      .join('');
  } catch (error) {
    bookingsList.innerHTML = `<p class="empty-state">${error.message}</p>`;
  }
}

// Create new booking
document.getElementById('booking-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const bookBtn = document.getElementById('book-btn');
  const serviceId = serviceSelect.value;
  const bookingDate = bookingDateInput.value;
  const timeSlot = timeSlotSelect.value;
  const notes = document.getElementById('notes').value.trim();

  if (!serviceId || !bookingDate || !timeSlot) {
    return showDashAlert('Please select a service, date, and time slot.', 'error');
  }

  try {
    bookBtn.disabled = true;
    bookBtn.textContent = 'BOOKING...';

    const res = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ serviceId, bookingDate, timeSlot, notes }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Booking failed');

    showDashAlert(data.message, 'success');
    document.getElementById('booking-form').reset();
    serviceDesc.textContent = '';
    loadMyBookings();
  } catch (error) {
    showDashAlert(error.message, 'error');
  } finally {
    bookBtn.disabled = false;
    bookBtn.innerHTML = '<i class="fa fa-check-circle"></i> CONFIRM BOOKING';
  }
});

// Cancel booking
window.cancelBooking = async (bookingId) => {
  try {
    const res = await fetch(`${API_BASE_URL}/bookings/${bookingId}/cancel`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    showDashAlert('Appointment cancelled.', 'success');
    loadMyBookings();
  } catch (error) {
    showDashAlert(error.message, 'error');
  }
};

document.getElementById('refresh-btn').addEventListener('click', loadMyBookings);

// Initialize
loadServices();
loadMyBookings();