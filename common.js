// Search functionality
function initializeSearch(tableId) {
    const searchInput = document.querySelector('.search-bar input');
    const table = document.getElementById(tableId);
    const rows = table.getElementsByTagName('tbody')[0].getElementsByTagName('tr');

    searchInput.addEventListener('keyup', function() {
        const searchTerm = searchInput.value.toLowerCase();

        for (let row of rows) {
            const cells = row.getElementsByTagName('td');
            let found = false;

            for (let cell of cells) {
                if (cell.textContent.toLowerCase().includes(searchTerm)) {
                    found = true;
                    break;
                }
            }

            row.style.display = found ? '' : 'none';
        }
    });
}

// Pagination functionality
function initializePagination(tableId, rowsPerPage = 5) {
    const table = document.getElementById(tableId);
    const rows = table.getElementsByTagName('tbody')[0].getElementsByTagName('tr');
    const totalPages = Math.ceil(rows.length / rowsPerPage);
    const pagination = document.querySelector('.pagination');
    let currentPage = 1;

    function showPage(page) {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;

        for (let i = 0; i < rows.length; i++) {
            rows[i].style.display = (i >= start && i < end) ? '' : 'none';
        }

        // Update pagination buttons
        const buttons = pagination.getElementsByClassName('page-btn');
        for (let button of buttons) {
            button.classList.remove('active');
            if (button.textContent == page) {
                button.classList.add('active');
            }
        }
    }

    // Clear existing pagination
    pagination.innerHTML = '';

    // Create pagination buttons
    for (let i = 1; i <= totalPages; i++) {
        const button = document.createElement('button');
        button.className = 'page-btn' + (i === 1 ? ' active' : '');
        button.textContent = i;
        button.addEventListener('click', () => {
            currentPage = i;
            showPage(currentPage);
        });
        pagination.appendChild(button);
    }

    if (totalPages > 1) {
        const nextButton = document.createElement('button');
        nextButton.className = 'page-btn';
        nextButton.textContent = 'Next';
        nextButton.addEventListener('click', () => {
            if (currentPage < totalPages) {
                currentPage++;
                showPage(currentPage);
            }
        });
        pagination.appendChild(nextButton);
    }

    showPage(1);
}

// Filter buttons functionality
function initializeFilters(tableId) {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const table = document.getElementById(tableId);
    const rows = table.getElementsByTagName('tbody')[0].getElementsByTagName('tr');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            button.classList.add('active');

            const filterValue = button.textContent.toLowerCase();

            for (let row of rows) {
                const statusCell = row.querySelector('.status');
                if (statusCell) {
                    const status = statusCell.textContent.toLowerCase();
                    if (filterValue === 'all' || filterValue === 'all ratings') {
                        row.style.display = '';
                    } else if (filterValue.includes('star')) {
                        const stars = row.querySelector('.rating').getElementsByClassName('fa-star').length;
                        const filterStars = parseInt(filterValue);
                        if (filterValue.includes('below')) {
                            row.style.display = stars <= filterStars ? '' : 'none';
                        } else {
                            row.style.display = stars === filterStars ? '' : 'none';
                        }
                    } else {
                        row.style.display = status === filterValue ? '' : 'none';
                    }
                }
            }
        });
    });
}

// Notification functionality
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('show');
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 2000);
    }, 100);
}

// Confirmation dialog
function showConfirmDialog(message, onConfirm) {
    const dialog = document.createElement('div');
    dialog.className = 'confirm-dialog';
    dialog.innerHTML = `
        <div class="confirm-dialog-content">
            <p>${message}</p>
            <div class="confirm-dialog-buttons">
                <button class="confirm-btn">Confirm</button>
                <button class="cancel-btn">Cancel</button>
            </div>
        </div>
    `;

    document.body.appendChild(dialog);

    dialog.querySelector('.confirm-btn').addEventListener('click', () => {
        onConfirm();
        dialog.remove();
    });

    dialog.querySelector('.cancel-btn').addEventListener('click', () => {
        dialog.remove();
    });
} 