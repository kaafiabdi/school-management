import React from 'react';
import { useAuth } from '../../context/AuthContext';

interface HasRoleProps {
  allowed: string[];
  children: React.ReactNode;
}

const HasRole: React.FC<HasRoleProps> = ({ allowed, children }) => {
  const { user } = useAuth();
  if (!user) return null;
  if (allowed.includes(user.role)) return <>{children}</>;
  return null;
};

export default HasRole;
