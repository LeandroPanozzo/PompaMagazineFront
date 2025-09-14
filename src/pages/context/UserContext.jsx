import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from './axiosConfig';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if we have a token but no user data
        const checkAuth = async () => {
            const token = localStorage.getItem('access');
            if (token) {
                try {
                    // Configure axios with the token
                    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                    
                    // Get current user information
                    const response = await axios.get('current-user/');
                    
                    // Process the user data - ensure trabajador flag is set
                    // En UserContext.js, cambia esta parte:
                    const userData = {
                        ...response.data,
                        trabajador: response.data.isWorker === true || response.data.trabajador === true
                    };
                    setUser(userData);
                    localStorage.setItem('user', JSON.stringify(userData));
                } catch (error) {
                    console.error("Failed to fetch user data:", error);
                    // Clear invalid tokens
                    localStorage.removeItem('access');
                    localStorage.removeItem('refresh');
                    localStorage.removeItem('user');
                    setUser(null);
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        };

        checkAuth();
    }, []);

    // Set up axios interceptor for token refresh
    useEffect(() => {
    const checkAuth = async () => {
        const token = localStorage.getItem('access');
        const storedUser = localStorage.getItem('user');
        
        if (token && storedUser) {
            try {
                // Si ya tenemos datos válidos en localStorage, úsalos
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                
                // Configure axios with the token
                axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                
                // Opcional: solo actualizar si es necesario
                // const response = await axios.get('current-user/');
                // ... resto del código
            } catch (error) {
                console.error("Failed to parse stored user data:", error);
                localStorage.removeItem('user');
                setUser(null);
            }
        } else if (token) {
            // Solo hacer la llamada si no tenemos datos de usuario
            try {
                axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                const response = await axios.get('current-user/');
                
                const userData = {
                    ...response.data,
                    trabajador: response.data.isWorker === true
                };
                
                setUser(userData);
                localStorage.setItem('user', JSON.stringify(userData));
            } catch (error) {
                console.error("Failed to fetch user data:", error);
                localStorage.removeItem('access');
                localStorage.removeItem('refresh');
                localStorage.removeItem('user');
                setUser(null);
            }
        } else {
            setUser(null);
        }
        setLoading(false);
    };

    checkAuth();
}, []);
    const logout = () => {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        localStorage.removeItem('user');
        
        // Clear authorization header
        delete axios.defaults.headers.common['Authorization'];
        
        setUser(null);
    };

    return (
        <UserContext.Provider value={{ user, setUser, loading, logout }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => useContext(UserContext);