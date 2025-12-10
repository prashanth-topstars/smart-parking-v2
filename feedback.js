document.addEventListener('DOMContentLoaded', function() {
    const database = firebase.database();
    
    // Default avatar URLs
    const defaultAvatars = [
        'https://img.icons8.com/color/96/000000/user-male-circle--v1.png',
        'https://img.icons8.com/color/96/000000/user-female-circle--v1.png',
        'https://img.icons8.com/color/96/000000/administrator-male.png',
        'https://img.icons8.com/color/96/000000/administrator-female.png',
        'https://img.icons8.com/color/96/000000/user-male.png',
        'https://img.icons8.com/color/96/000000/user-female.png'
    ];

    // Simple string hash function for selecting avatar
    function hashString(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash);
    }

    // Update feedback statistics
    function updateFeedbackStats(feedbacks) {
        let totalRating = 0;
        let totalFeedbacks = 0;
        let positiveFeedbacks = 0;
        
        Object.values(feedbacks || {}).forEach(feedback => {
            totalRating += feedback.rating;
            totalFeedbacks++;
            if (feedback.rating >= 4) positiveFeedbacks++;
        });

        const averageRating = totalFeedbacks > 0 ? (totalRating / totalFeedbacks).toFixed(1) : 0;
        const positivePercentage = totalFeedbacks > 0 ? Math.round((positiveFeedbacks / totalFeedbacks) * 100) : 0;

        // Update UI
        document.querySelector('.rating-number').textContent = averageRating;
        document.querySelector('.stat-number').textContent = totalFeedbacks;
        document.querySelectorAll('.stat-number')[1].textContent = positivePercentage + '%';
        
        // Update stars
        const starsContainer = document.querySelector('.stars');
        starsContainer.innerHTML = '';
        for (let i = 1; i <= 5; i++) {
            const star = document.createElement('i');
            star.className = `fas fa-${i <= averageRating ? 'star' : 
                            (i - 0.5 <= averageRating ? 'star-half-alt' : 'star')}`;
            starsContainer.appendChild(star);
        }
    }

    // Create feedback item element
    function createFeedbackItem(id, feedback) {
        const feedbackItem = document.createElement('div');
        feedbackItem.className = 'feedback-item';
        feedbackItem.dataset.id = id;
        
        const userName = feedback.userName;
        const avatarIndex = hashString(userName) % defaultAvatars.length;
        
        feedbackItem.innerHTML = `
            <div class="feedback-header">
                <img src="${defaultAvatars[avatarIndex]}" alt="User" class="feedback-avatar">
                <div class="user-info">
                    <h4>${userName}</h4>
                    <span class="date">${new Date(feedback.timestamp).toLocaleDateString()}</span>
                </div>
                <div class="rating">
                    ${Array(5).fill(0).map((_, i) => 
                        `<i class="fas fa-star${i < feedback.rating ? '' : ' far'}"></i>`
                    ).join('')}
                </div>
            </div>
            <p class="feedback-text">"${feedback.text}"</p>
            <div class="feedback-actions">
                <button class="action-btn reply"><i class="fas fa-reply"></i> Reply</button>
                <button class="action-btn delete"><i class="fas fa-trash"></i> Delete</button>
            </div>
        `;

        // Add replies if they exist
        if (feedback.replies) {
            Object.entries(feedback.replies).forEach(([replyId, reply]) => {
                const replyElement = document.createElement('div');
                replyElement.className = 'feedback-reply';
                replyElement.dataset.id = replyId;
                replyElement.innerHTML = `
                    <p class="reply-text"><strong>Admin Reply:</strong> ${reply.text}</p>
                    <span class="reply-date">${new Date(reply.timestamp).toLocaleString()}</span>
                `;
                feedbackItem.appendChild(replyElement);
            });
        }

        return feedbackItem;
    }

    // Initialize real-time feedback listener
    const feedbackList = document.querySelector('.feedback-list');
    database.ref('feedback').on('value', (snapshot) => {
        const feedbacks = snapshot.val() || {};
        feedbackList.innerHTML = '';
        
        // Sort feedbacks by timestamp (newest first)
        Object.entries(feedbacks)
            .sort(([,a], [,b]) => b.timestamp - a.timestamp)
            .forEach(([id, feedback]) => {
                feedbackList.appendChild(createFeedbackItem(id, feedback));
            });
            
        updateFeedbackStats(feedbacks);
    });

    // Handle reply submission
    document.querySelector('.feedback-list').addEventListener('click', async (e) => {
        const button = e.target.closest('.action-btn');
        if (!button) return;

        const feedbackItem = button.closest('.feedback-item');
        const feedbackId = feedbackItem.dataset.id;

        if (button.classList.contains('reply')) {
            // Show reply modal
            const modal = document.getElementById('replyModal');
            modal.classList.add('show');

            // Handle reply submission
            const form = document.getElementById('replyForm');
            form.onsubmit = async (e) => {
                e.preventDefault();
                
                const replyText = document.getElementById('replyText').value;
                const replyRef = database.ref(`feedback/${feedbackId}/replies`).push();
                
                await replyRef.set({
                    text: replyText,
                    timestamp: firebase.database.ServerValue.TIMESTAMP,
                    adminId: auth.currentUser.uid
                });

                modal.classList.remove('show');
                form.reset();
                showNotification('Reply sent successfully');
            };
        } else if (button.classList.contains('delete')) {
            showConfirmDialog('Are you sure you want to delete this feedback?', async () => {
                await database.ref(`feedback/${feedbackId}`).remove();
                showNotification('Feedback deleted successfully');
            });
        }
    });

    // Filter functionality
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filterValue = button.textContent.toLowerCase();
            const items = document.querySelectorAll('.feedback-item');

            items.forEach(item => {
                const stars = item.querySelector('.rating').getElementsByClassName('fa-star').length;
                
                if (filterValue === 'all ratings') {
                    item.style.display = '';
                } else if (filterValue === '5 star') {
                    item.style.display = stars === 5 ? '' : 'none';
                } else if (filterValue === '4 star') {
                    item.style.display = stars === 4 ? '' : 'none';
                } else if (filterValue === '3 star & below') {
                    item.style.display = stars <= 3 ? '' : 'none';
                }
            });
        });
    });

    // Search functionality
    const searchInput = document.querySelector('.search-bar input');
    searchInput.addEventListener('keyup', function() {
        const searchTerm = searchInput.value.toLowerCase();
        const items = document.querySelectorAll('.feedback-item');

        items.forEach(item => {
            const userName = item.querySelector('h4').textContent.toLowerCase();
            const feedbackText = item.querySelector('.feedback-text').textContent.toLowerCase();

            if (userName.includes(searchTerm) || feedbackText.includes(searchTerm)) {
                item.style.display = '';
            } else {
                item.style.display = 'none';
            }
        });
    });
}); 