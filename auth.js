// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDLlgc9ycaZ-woCz1NrlW9y5lKio6iu680",
    authDomain: "parkease-admin.firebaseapp.com",
    projectId: "parkease-admin",
    storageBucket: "parkease-admin.firebasestorage.app",
    messagingSenderId: "29525844983",
    appId: "1:29525844983:web:13da233ffecfcd048ec4f2",
    measurementId: "G-EZ6RYGGQNH",
    databaseURL: "https://parkease-admin-default-rtdb.firebaseio.com"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const database = firebase.database();

// Default profile image URLs
const defaultProfileImages = [
    'https://img.icons8.com/color/96/000000/user-male-circle--v1.png',
    'https://img.icons8.com/color/96/000000/user-female-circle--v1.png',
    'https://img.icons8.com/color/96/000000/administrator-male.png',
    'https://img.icons8.com/color/96/000000/administrator-female.png'
];

// Authentication state observer
auth.onAuthStateChanged(user => {
    if (!user) {
        // User is not logged in, redirect to login page
        if (!window.location.pathname.includes('login.html')) {
            window.location.href = 'login.html';
        }
    } else {
        // User is logged in
        updateUserInfo(user);
        initializeUserDropdown();
        
        // Store user data in database
        database.ref('users/' + user.uid).update({
            email: user.email,
            lastLogin: new Date().toISOString(),
            profileImage: localStorage.getItem('userProfileImage') || null
        });
    }
});

// Simple string hash function for selecting profile image
function hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash);
}

// Update user info in the UI
function updateUserInfo(user) {
    // Get user profile elements
    const userProfileImg = document.querySelector('.profile-pic');
    if (!userProfileImg) return;
    
    // Check if there's a saved profile image in localStorage
    const savedProfileImage = localStorage.getItem('userProfileImage');
    
    if (savedProfileImage) {
        // Use saved profile image
        userProfileImg.src = savedProfileImage;
    } else if (user.photoURL) {
        // Use Firebase profile image if available
        userProfileImg.src = user.photoURL;
        localStorage.setItem('userProfileImage', user.photoURL);
    } else {
        // Fallback to default image based on email
        const emailHash = hashString(user.email);
        const imageIndex = emailHash % defaultProfileImages.length;
        const defaultImage = defaultProfileImages[imageIndex];
        userProfileImg.src = defaultImage;
        localStorage.setItem('userProfileImage', defaultImage);
    }
    
    // Update all profile images on the page
    document.querySelectorAll('.profile-pic').forEach(img => {
        img.src = userProfileImg.src;
    });
}

// Initialize user dropdown menu
function initializeUserDropdown() {
    const userProfile = document.querySelector('.user-profile');
    const profilePic = document.querySelector('.profile-pic');
    
    if (!userProfile || !profilePic) return;

    // Create dropdown if it doesn't exist
    if (!document.querySelector('.user-dropdown')) {
        const dropdown = document.createElement('div');
        dropdown.className = 'user-dropdown';
        dropdown.innerHTML = `
            <div class="user-info">
                <div class="user-profile-header">
                    <img class="dropdown-profile-pic" src="${profilePic.src}" alt="Profile">
                    <span class="user-email">${auth.currentUser.email}</span>
                </div>
            </div>
            <div class="dropdown-divider"></div>
            <a href="#" class="dropdown-item logout-btn">
                <i class="fas fa-sign-out-alt"></i> Logout
            </a>
        `;
        
        userProfile.appendChild(dropdown);
        userProfile.style.position = 'relative';
        
        // Add click event for profile picture
        profilePic.addEventListener('click', () => {
            const dropdownMenu = document.querySelector('.user-dropdown');
            if (dropdownMenu) {
                dropdownMenu.style.display = dropdownMenu.style.display === 'none' ? 'block' : 'none';
            }
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            const dropdown = document.querySelector('.user-dropdown');
            if (dropdown && !userProfile.contains(e.target)) {
                dropdown.style.display = 'none';
            }
        });
        
        // Add logout functionality
        const logoutBtn = dropdown.querySelector('.logout-btn');
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }
}

// Logout function
function logout() {
    auth.signOut()
        .then(() => {
            localStorage.removeItem('userProfileImage');
            window.location.href = 'login.html';
        })
        .catch(error => {
            console.error('Logout Error:', error);
            showNotification('Failed to logout. Please try again.', 'error');
        });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    const user = auth.currentUser;
    if (user) {
        updateUserInfo(user);
        initializeUserDropdown();
    }
}); 