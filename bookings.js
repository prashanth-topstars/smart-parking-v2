document.addEventListener('DOMContentLoaded', function() {
    // Add ID to the table
    document.querySelector('table').id = 'bookingsTable';

    // Initialize common functionalities
    initializeSearch('bookingsTable');
    initializePagination('bookingsTable');
    initializeFilters('bookingsTable');

    // View Booking Modal HTML
    const viewModalHTML = `
        <div class="modal" id="viewBookingModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Booking Details</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="booking-details">
                    <div class="form-group">
                        <label>Booking ID</label>
                        <p id="viewBookingId"></p>
                    </div>
                    <div class="form-group">
                        <label>Customer Name</label>
                        <p id="viewCustomerName"></p>
                    </div>
                    <div class="form-group">
                        <label>Vehicle Number</label>
                        <p id="viewVehicleNo"></p>
                    </div>
                    <div class="form-group">
                        <label>Slot Number</label>
                        <p id="viewSlotNo"></p>
                    </div>
                    <div class="form-group">
                        <label>Check-in Time</label>
                        <p id="viewCheckInTime"></p>
                    </div>
                    <div class="form-group">
                        <label>Expected Duration</label>
                        <p id="viewDuration"></p>
                    </div>
                    <div class="form-group">
                        <label>Status</label>
                        <p id="viewStatus"></p>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Edit Booking Modal HTML
    const editModalHTML = `
        <div class="modal" id="bookingModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 id="modalTitle">Edit Booking</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <form id="bookingForm">
                    <div class="form-group">
                        <label for="customerName">Customer Name</label>
                        <input type="text" id="customerName" required>
                    </div>
                    <div class="form-group">
                        <label for="vehicleNo">Vehicle Number</label>
                        <input type="text" id="vehicleNo" required>
                    </div>
                    <div class="form-group">
                        <label for="slotNo">Slot Number</label>
                        <input type="text" id="slotNo" required>
                    </div>
                    <div class="form-group">
                        <label for="duration">Expected Duration</label>
                        <input type="text" id="duration" required>
                    </div>
                    <div class="form-group">
                        <label for="status">Status</label>
                        <select id="status" required>
                            <option value="Active">Active</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>
                    <div class="form-buttons">
                        <button type="button" class="cancel-btn">Cancel</button>
                        <button type="submit" class="save-btn">Save</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    // Add modals to the page
    document.body.insertAdjacentHTML('beforeend', viewModalHTML);
    document.body.insertAdjacentHTML('beforeend', editModalHTML);

    // Get modal elements
    const viewModal = document.getElementById('viewBookingModal');
    const editModal = document.getElementById('bookingModal');
    const form = document.getElementById('bookingForm');

    // Close modal function
    function closeModal(modal) {
        modal.classList.remove('show');
    }

    // Add close functionality to all modals
    document.querySelectorAll('.modal').forEach(modal => {
        const closeBtn = modal.querySelector('.modal-close');
        const cancelBtn = modal.querySelector('.cancel-btn');

        if (closeBtn) closeBtn.addEventListener('click', () => closeModal(modal));
        if (cancelBtn) cancelBtn.addEventListener('click', () => closeModal(modal));
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal(modal);
        });
    });

    // Handle action buttons
    document.querySelector('tbody').addEventListener('click', (e) => {
        const button = e.target.closest('.action-btn');
        if (!button) return;

        const row = button.closest('tr');

        if (button.classList.contains('view')) {
            // Fill view modal with row data
            document.getElementById('viewBookingId').textContent = row.cells[0].textContent;
            document.getElementById('viewCustomerName').textContent = row.cells[1].textContent;
            document.getElementById('viewVehicleNo').textContent = row.cells[2].textContent;
            document.getElementById('viewSlotNo').textContent = row.cells[3].textContent;
            document.getElementById('viewCheckInTime').textContent = row.cells[4].textContent;
            document.getElementById('viewDuration').textContent = row.cells[5].textContent;
            document.getElementById('viewStatus').textContent = row.cells[6].textContent;

            // Show view modal
            viewModal.classList.add('show');
        } else if (button.classList.contains('edit')) {
            // Fill edit form with row data
            document.getElementById('customerName').value = row.cells[1].textContent;
            document.getElementById('vehicleNo').value = row.cells[2].textContent;
            document.getElementById('slotNo').value = row.cells[3].textContent;
            document.getElementById('duration').value = row.cells[5].textContent;
            document.getElementById('status').value = row.cells[6].querySelector('.status').textContent;

            // Show edit modal
            editModal.classList.add('show');

            // Update form submission
            form.onsubmit = (e) => {
                e.preventDefault();
                
                // Update row data
                row.cells[1].textContent = document.getElementById('customerName').value;
                row.cells[2].textContent = document.getElementById('vehicleNo').value;
                row.cells[3].textContent = document.getElementById('slotNo').value;
                row.cells[5].textContent = document.getElementById('duration').value;
                const status = document.getElementById('status').value;
                row.cells[6].innerHTML = `<span class="status ${status.toLowerCase()}">${status}</span>`;

                closeModal(editModal);
                showNotification('Booking updated successfully');
                form.onsubmit = null;
            };
        } else if (button.classList.contains('delete')) {
            showConfirmDialog('Are you sure you want to delete this booking?', () => {
                row.remove();
                showNotification('Booking deleted successfully');
                initializePagination('bookingsTable');
            });
        }
    });
}); 