const API_BASE_URL = 'http://localhost:5000/api';
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || 'null');

if (!token || !user || user.role !== 'admin') {
  window.location.href = 'login.html';
}

document.getElementById('admin-name').textContent = `Admin: ${user.fullName}`;

const adminAlert = document.getElementById('admin-alert');
const adminList = document.getElementById('admin-bookings-list');

function showAdminAlert(message, type) {
  adminAlert.textContent = message;
  adminAlert.className = `alert ${type}`;
  setTimeout(() => {
    adminAlert.className = 'alert hidden';
  }, 4000);
}

document.getElementById('logout-btn').addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
});

async function loadAllBookings() {
  try {
    const res = await fetch(`${API_BASE_URL}/bookings/all`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch bookings');

    const bookings = data.bookings || [];
    document.getElementById('total-all').textContent = bookings.length;
    document.getElementById('pending-all').textContent = bookings.filter((b) => b.status === 'Pending').length;
    document.getElementById('confirmed-all').textContent = bookings.filter((b) => b.status === 'Confirmed').length;

    if (bookings.length === 0) {
      adminList.innerHTML = '<p class="empty-state">No client bookings found yet.</p>';
      return;
    }

    adminList.innerHTML = bookings
      .map(
        (b) => `
      <div class="booking-card">
        <div class="booking-info">
          <h4>${b.serviceName} ($${b.price}) — <span style="color:#0b4dbb;">${b.client ? b.client.fullName : 'Client'}</span></h4>
          <p class="booking-meta">
            <i class="fa fa-envelope"></i> ${b.client ? b.client.email : ''} &nbsp;|&nbsp;
            <i class="fa fa-phone"></i> ${b.client ? b.client.phone : ''}
          </p>
          <p class="booking-meta" style="margin-top:4px;">
            <i class="fa fa-calendar"></i> ${b.bookingDate} &nbsp;|&nbsp;
            <i class="fa fa-clock"></i> ${b.timeSlot}
          </p>
          ${b.notes ? `<p class="booking-meta" style="margin-top:4px;">Note: ${b.notes}</p>` : ''}
        </div>
        <div class="booking-actions">
          <span class="badge ${b.status}">${b.status}</span>
          <div style="display:flex; gap:6px; margin-top:4px;">
            <button type="button" class="cancel-btn" style="border-color:#2e7d32; color:#2e7d32;" onclick="updateStatus('${b._id}', 'Confirmed')">Confirm</button>
            <button type="button" class="cancel-btn" style="border-color:#1565c0; color:#1565c0;" onclick="updateStatus('${b._id}', 'Completed')">Complete</button>
            <button type="button" class="cancel-btn" onclick="updateStatus('${b._id}', 'Cancelled')">Cancel</button>
          </div>
        </div>
      </div>
    `
      )
      .join('');
  } catch (error) {
    adminList.innerHTML = `<p class="empty-state">${error.message}</p>`;
  }
}

window.updateStatus = async (bookingId, status) => {
  try {
    const res = await fetch(`${API_BASE_URL}/bookings/${bookingId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    showAdminAlert(`Status updated to ${status}`, 'success');
    loadAllBookings();
  } catch (error) {
    showAdminAlert(error.message, 'error');
  }
};

document.getElementById('refresh-all-btn').addEventListener('click', loadAllBookings);
loadAllBookings();