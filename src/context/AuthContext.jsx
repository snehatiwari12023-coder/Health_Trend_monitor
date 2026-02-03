import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        // Check for stored user/token on load
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');

        if (storedUser && token) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email, password, role, area) => {
        // In a real app, you would call api.post('/auth/login', { email, password })
        // For now, we simulate a successful login response with a fake token

        console.log("Logging in:", { email, role, area });

        const mockUser = {
            id: 1,
            name: email.split('@')[0], // Derive name from email for demo
            email,
            role,
            area: role !== 'admin' ? area : null, // Admin sees all
        };

        const mockToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock-token-payload.signature";

        // Save to storage
        localStorage.setItem('user', JSON.stringify(mockUser));
        localStorage.setItem('token', mockToken);

        setUser(mockUser);

        // Redirect based on role
        navigate(`/${role}`);
        return { success: true };
    };

    const register = async (userData) => {
        // In real app: api.post('/auth/register', userData)
        console.log("Registering:", userData);

        // Auto-login after register for demo
        return login(userData.email, userData.password, userData.role, userData.area);
    };

    const logout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
        navigate('/login');
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
