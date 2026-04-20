import React, { createContext, useState, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    const login = async (email, password) => {
        try {
            const response = await axios.post('http://localhost:8081/api/users/login', { email, password });
            setUser(response.data);
            return { success: true };
        } catch (error) {
            const data = error.response?.data;
            let errorMessage = 'Login failed';
            
            if (data) {
                if (data.error) {
                    errorMessage = data.error;
                } else if (typeof data === 'object') {
                    // Extract first validation error if present (e.g. { "email": "Invalid email" })
                    errorMessage = Object.values(data)[0] || 'Validation failed';
                }
            }
            
            return { success: false, message: errorMessage };
        }
    };

    const logout = () => {
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
