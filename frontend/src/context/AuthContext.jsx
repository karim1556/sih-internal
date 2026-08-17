'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { createClient } from '../utils/supabase/client';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        // Fetch role from user_profiles table
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('full_name, role, assigned_station')
          .eq('email', session.user.email)
          .single();

        setUser({
          ...session.user,
          ...profile
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    fetchSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          const { data: profile } = await supabase
            .from('user_profiles')
            .select('full_name, role, assigned_station')
            .eq('email', session.user.email)
            .single();

          setUser({
            ...session.user,
            ...profile
          });
        } else {
          setUser(null);
        }
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const loginUser = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const registerUser = async (email, password, fullName) => {
    // 1. Sign up user in Supabase Auth
    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password,
    });
    
    if (error) throw error;

    // 2. Insert into user_profiles table as PASSENGER
    if (data?.user) {
      const { error: profileError } = await supabase
        .from('user_profiles')
        .insert([
          { 
            id: data.user.id, 
            email: email, 
            password: password, // Note: not recommended for prod, but kept for legacy compat
            full_name: fullName, 
            role: 'PASSENGER' 
          }
        ]);
        
      if (profileError) {
        console.error("Profile creation failed", profileError);
      }
    }

    return data;
  };

  const logoutUser = async () => {
    await supabase.auth.signOut();
  };

  const updateUserStation = async (newStation) => {
    if (!user) return;
    const { error } = await supabase
      .from('user_profiles')
      .update({ assigned_station: newStation, role: 'STATION_MASTER' })
      .eq('email', user.email);
    
    if (!error) {
      setUser(prev => ({ ...prev, assigned_station: newStation, role: 'STATION_MASTER' }));
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login: loginUser, register: registerUser, logout: logoutUser, updateStation: updateUserStation, supabase }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
