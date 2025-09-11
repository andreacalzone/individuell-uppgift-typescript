import React, { createContext, useContext, useState, useEffect } from "react";
import type { User } from "../types/types";
import { saveToStorage, loadFromStorage } from "../utils/storage";

type UserContextType = {
  currentUser: User | null;
  register: (username: string, password: string, email?: string) => boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const storedUsers = loadFromStorage<User[]>("users", []);
    
    // Lägg till admin-användare om den inte redan finns
    if (!storedUsers.some(u => u.username === "admin")) {
      const adminUser: User = {
        id: "admin-id",
        username: "admin",
        password: "admin123",
        email: "admin@example.com",
        isModerator: true,
      };
      return [adminUser, ...storedUsers];
    }
    
    return storedUsers;
  });
  
  const [currentUser, setCurrentUser] = useState<User | null>(() =>
    loadFromStorage<User | null>("currentUser", null)
  );

  useEffect(() => {
    saveToStorage("users", users);
  }, [users]);

  useEffect(() => {
    saveToStorage("currentUser", currentUser);
  }, [currentUser]);

  const register = (username: string, password: string, email?: string): boolean => {
    if (users.some(u => u.username === username)) {
      return false;
    }
    const newUser: User = {
      id: crypto.randomUUID(),
      username,
      password,
      email,
      isModerator: false,
    };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    return true;
  };

  const login = (username: string, password: string): boolean => {
    const foundUser = users.find(u => u.username === username && u.password === password);
    if (foundUser) {
      setCurrentUser(foundUser);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  return (
    <UserContext.Provider value={{ currentUser, register, login, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used inside UserProvider");
  return context;
};