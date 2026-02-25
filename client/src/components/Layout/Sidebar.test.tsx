import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import React from 'react';
import { vi, describe, test, expect } from 'vitest';
import Sidebar from './Sidebar';

// Mock the AuthContext hook
vi.mock('../../context/AuthContext', () => ({
    useAuth: () => ({ user: { role: 'student', name: 'Student One' } })
}));

// Mock SettingsContext
vi.mock('../../context/SettingsContext', () => ({
    useSettings: () => ({ schoolName: 'Test School', logoUrl: '' })
}));

describe('Sidebar (student)', () => {
    test('renders student menu items only', () => {
        render(<MemoryRouter><Sidebar isOpen={true} onClose={() => {}} /></MemoryRouter>);

        // Expect student-specific entries
        expect(screen.getByText(/Dashboard/i)).toBeTruthy();
        expect(screen.getByText(/Results/i)).toBeTruthy();
        expect(screen.getByText(/Attendance/i)).toBeTruthy();
        expect(screen.getByText(/Fees/i)).toBeTruthy();
        expect(screen.getByText(/Timetable/i)).toBeTruthy();
        expect(screen.getByText(/Profile/i)).toBeTruthy();

        // Admin-only items should not be present
        expect(screen.queryByText(/Students/i)).toBeNull();
        expect(screen.queryByText(/Teachers/i)).toBeNull();
    });
});
