import { useState, useEffect } from 'react';

const API_BASE = "http://localhost:8000";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // On popup open — check if already signed in
    chrome.storage.local.get(['user', 'access_token'], (data) => {
      if (data.user && data.access_token) {
        setUser(data.user);
        setIsSignedIn(true);
      }
      setLoading(false);
    });
  }, []);

  const signIn = () => {
    setLoading(true);

    // Step 1 — get real Google OAuth token
    chrome.identity.getAuthToken({ interactive: true }, async (googleToken) => {
      if (chrome.runtime.lastError) {
        console.error(chrome.runtime.lastError.message);
        setLoading(false);
        return;
      }

      try {
        // Step 2 — get REAL user info from Google
        const profileResp = await fetch(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          { headers: { Authorization: `Bearer ${googleToken}` } }
        );
        const profile = await profileResp.json();

        // Step 3 — verify with our backend
        const backendResp = await fetch(`${API_BASE}/auth/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ google_token: googleToken })
        });
        const backendData = await backendResp.json();

        // Step 4 — save REAL user to chrome storage
        const userData = {
          name: profile.name,
          email: profile.email,
          picture: profile.picture
        };

        chrome.storage.local.set({
          user: userData,
          access_token: googleToken,
  
          google_token: googleToken
        }, () => {
          setUser(userData);
          setIsSignedIn(true);
          setLoading(false);
        });

      } catch (error) {
        console.error('Auth failed:', error);
        setLoading(false);
      }
    });
  };
const signOut = () => {
  // Get real token first
  chrome.identity.getAuthToken({ interactive: false }, (result) => {
    // Extract string token from result object
    const token = typeof result === 'string' ? result : (result as any)?.token;
    
    if (token) {
      chrome.identity.removeCachedAuthToken({ token: token }, () => {
        chrome.storage.local.clear(() => {
          setUser(null);
          setIsSignedIn(false);
        });
      });
    } else {
      chrome.storage.local.clear(() => {
        setUser(null);
        setIsSignedIn(false);
      });
    }
  });
};

  const getToken = () => {
    return new Promise((resolve) => {
      chrome.storage.local.get(['google_token'], (data) => {
        resolve(data.google_token);
      });
    });
  };

  return { user, isSignedIn, signIn, signOut, getToken, loading };
}