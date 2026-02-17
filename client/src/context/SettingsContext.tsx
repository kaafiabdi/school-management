import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

interface SettingsContextType {
    schoolName: string;
    logoUrl: string;
    updateSettings: (name: string, logo: string) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (!context) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
};

interface SettingsProviderProps {
    children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
    const [schoolName, setSchoolName] = useState('EduSchool');
    const [logoUrl, setLogoUrl] = useState(''); // Empty string means use default icon

    useEffect(() => {
        const savedName = localStorage.getItem('schoolName');
        const savedLogo = localStorage.getItem('logoUrl');

        if (savedName) setSchoolName(savedName);
        if (savedLogo) setLogoUrl(savedLogo);
    }, []);

    const updateSettings = (name: string, logo: string) => {
        setSchoolName(name);
        setLogoUrl(logo);
        localStorage.setItem('schoolName', name);
        localStorage.setItem('logoUrl', logo);
    };

    return (
        <SettingsContext.Provider value={{ schoolName, logoUrl, updateSettings }}>
            {children}
        </SettingsContext.Provider>
    );
};
