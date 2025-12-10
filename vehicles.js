document.addEventListener('DOMContentLoaded', function() {
    // Add ID to the table
    document.querySelector('table').id = 'vehiclesTable';

    // Initialize common functionalities
    initializeSearch('vehiclesTable');
    initializePagination('vehiclesTable');

    // Add Vehicle Modal HTML
    const modalHTML = `
        <div class="modal" id="vehicleModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 id="modalTitle">Add Vehicle</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <form id="vehicleForm">
                    <div class="form-group">
                        <label for="vehicleNo">Vehicle Number</label>
                        <input type="text" id="vehicleNo" required>
                    </div>
                    <div class="form-group">
                        <label for="vehicleType">Vehicle Type</label>
                        <select id="vehicleType" required>
                            <option value="Car">Car</option>
                            <option value="Bike">Bike</option>
                            <option value="Truck">Truck</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="ownerName">Owner Name</label>
                        <input type="text" id="ownerName" required>
                    </div>
                    <div class="form-group">
                        <label for="contact">Contact Number</label>
                        <input type="tel" id="contact" required>
                    </div>
                    <div class="form-buttons">
                        <button type="button" class="cancel-btn">Cancel</button>
                        <button type="submit" class="save-btn">Save</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    // Add modal to the page
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Get modal elements
    const modal = document.getElementById('vehicleModal');
    const form = document.getElementById('vehicleForm');
    const addBtn = document.querySelector('.add-btn');
    const closeBtn = modal.querySelector('.modal-close');
    const cancelBtn = modal.querySelector('.cancel-btn');

    // Add Vehicle button click
    addBtn.addEventListener('click', () => {
        form.reset();
        modal.classList.add('show');
    });

    // Close modal
    function closeModal() {
        modal.classList.remove('show');
    }

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Get form values
        const vehicleNo = document.getElementById('vehicleNo').value;
        const vehicleType = document.getElementById('vehicleType').value;
        const ownerName = document.getElementById('ownerName').value;
        const contact = document.getElementById('contact').value;

        // Create new table row
        const newRow = document.createElement('tr');
        newRow.innerHTML = `
            <td>${vehicleNo}</td>
            <td>${vehicleType}</td>
            <td>${ownerName}</td>
            <td>${contact}</td>
            <td>${new Date().toLocaleTimeString()}</td>
            <td>-</td>
            <td><span class="status active">Active</span></td>
            <td>
                <button class="action-btn edit"><i class="fas fa-edit"></i></button>
                <button class="action-btn delete"><i class="fas fa-trash"></i></button>
            </td>
        `;

        // Add row to table
        document.querySelector('tbody').prepend(newRow);

        // Close modal and show notification
        closeModal();
        showNotification('Vehicle added successfully');

        // Reinitialize pagination
        initializePagination('vehiclesTable');
    });

    // Edit and Delete functionality
    document.querySelector('tbody').addEventListener('click', (e) => {
        const button = e.target.closest('.action-btn');
        if (!button) return;

        const row = button.closest('tr');

        if (button.classList.contains('edit')) {
            // Fill form with row data
            document.getElementById('vehicleNo').value = row.cells[0].textContent;
            document.getElementById('vehicleType').value = row.cells[1].textContent;
            document.getElementById('ownerName').value = row.cells[2].textContent;
            document.getElementById('contact').value = row.cells[3].textContent;

            // Show modal
            document.getElementById('modalTitle').textContent = 'Edit Vehicle';
            modal.classList.add('show');

            // Update form submission
            form.onsubmit = (e) => {
                e.preventDefault();
                
                // Update row data
                row.cells[0].textContent = document.getElementById('vehicleNo').value;
                row.cells[1].textContent = document.getElementById('vehicleType').value;
                row.cells[2].textContent = document.getElementById('ownerName').value;
                row.cells[3].textContent = document.getElementById('contact').value;

                closeModal();
                showNotification('Vehicle updated successfully');
                form.onsubmit = null; // Reset form submission handler
            };
        } else if (button.classList.contains('delete')) {
            showConfirmDialog('Are you sure you want to delete this vehicle?', () => {
                row.remove();
                showNotification('Vehicle deleted successfully');
                initializePagination('vehiclesTable');
            });
        }
    });
});