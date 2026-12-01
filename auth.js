// Authentication Functions
const API_URL = 'http://localhost:3000/api'; // Ganti dengan API endpoint Anda

class AuthService {
    // Simpan data user ke localStorage
    static setUser(user) {
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('isAuthenticated', 'true');
    }

    // Ambil data user dari localStorage
    static getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }

    // Cek apakah user sudah login
    static isAuthenticated() {
        return localStorage.getItem('isAuthenticated') === 'true';
    }

    // Login function
    static async login(email, password) {
        try {
            // Simulasi API call
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password })
            });

            if (!response.ok) {
                throw new Error('Login failed');
            }

            const data = await response.json();
            
            // Simpan user data
            this.setUser(data.user);
            
            // Redirect ke dashboard
            window.location.href = 'dashboard.html';
            
            return data;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    // Register function
    static async register(userData) {
        try {
            const response = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData)
            });

            if (!response.ok) {
                throw new Error('Registration failed');
            }

            const data = await response.json();
            
            // Auto login setelah register
            this.setUser(data.user);
            
            // Redirect ke dashboard
            window.location.href = 'dashboard.html';
            
            return data;
        } catch (error) {
            console.error('Registration error:', error);
            throw error;
        }
    }

    // Logout function
    static logout() {
        localStorage.removeItem('user');
        localStorage.removeItem('isAuthenticated');
        window.location.href = 'index.html';
    }

    // Update profile function
    static async updateProfile(userData) {
        try {
            const user = this.getUser();
            if (!user) {
                throw new Error('User not authenticated');
            }

            const response = await fetch(`${API_URL}/profile/${user.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify(userData)
            });

            if (!response.ok) {
                throw new Error('Update failed');
            }

            const data = await response.json();
            
            // Update user data di localStorage
            this.setUser({ ...user, ...data.user });
            
            return data;
        } catch (error) {
            console.error('Update error:', error);
            throw error;
        }
    }

    // Check authentication on page load
    static checkAuth() {
        const currentPage = window.location.pathname;
        const isAuthPage = currentPage.includes('login') || currentPage.includes('register');
        
        if (this.isAuthenticated() && isAuthPage) {
            // Jika sudah login tapi di halaman auth, redirect ke dashboard
            window.location.href = 'dashboard.html';
        } else if (!this.isAuthenticated() && currentPage.includes('dashboard')) {
            // Jika belum login tapi mau akses dashboard, redirect ke login
            window.location.href = 'pages/login.html';
        }
    }
}

// Form validation functions
class FormValidator {
    static validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    static validatePassword(password) {
        return password.length >= 6;
    }

    static validateName(name) {
        return name.trim().length >= 2;
    }

    static validatePhone(phone) {
        const re = /^[0-9]{10,13}$/;
        return re.test(phone);
    }
}

// Initialize auth check on page load
document.addEventListener('DOMContentLoaded', () => {
    AuthService.checkAuth();
    
    // Update user info if logged in
    if (AuthService.isAuthenticated()) {
        const user = AuthService.getUser();
        const userElements = document.querySelectorAll('.user-name');
        userElements.forEach(element => {
            element.textContent = user.name || 'User';
        });
    }
});

// Export untuk penggunaan di file lain
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AuthService, FormValidator };
}