import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const googleProvider = new GoogleAuthProvider();

const API_URL = '/api';

async function request(path: string, options: RequestInit = {}) {
  const user = auth.currentUser;
  const token = user ? await user.getIdToken() : null;
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  auth: {
    register: async ({ email, password, name, role }: any) => {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      // Sync profile to server/firestore
      await request('/auth/profile', { 
        method: 'POST', 
        body: JSON.stringify({ uid: user.uid, email, name, role }) 
      });
      return { user: { id: user.uid, email, name, role }, token: await user.getIdToken() };
    },
    login: async ({ email, password }: any) => {
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      // The server will verify the token and return the profile info on future requests
      const token = await user.getIdToken();
      const res = await fetch(`${API_URL}/auth/profile/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to fetch profile");
      const profile = await res.json();
      return { user: { ...profile, id: user.uid, uid: user.uid }, token };
    },
    loginWithGoogle: async (role: string = 'patient') => {
      const { user } = await signInWithPopup(auth, googleProvider);
      const token = await user.getIdToken();
      
      // Try to get profile
      try {
        const res = await fetch(`${API_URL}/auth/profile/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (res.ok) {
          const profile = await res.json();
          return { user: { ...profile, id: user.uid, uid: user.uid }, token };
        } else {
          // If profile doesn't exist, create one
          await request('/auth/profile', { 
            method: 'POST', 
            body: JSON.stringify({ 
              uid: user.uid, 
              email: user.email, 
              name: user.displayName || 'Google User', 
              role 
            }) 
          });
          return { 
            user: { id: user.uid, uid: user.uid, email: user.email, name: user.displayName, role }, 
            token 
          };
        }
      } catch (e) {
        throw new Error("Failed to authenticate with Google");
      }
    },
    logout: () => signOut(auth),
  },
  demo: {
    seed: (patientId: string) => request('/demo/seed', { method: 'POST', body: JSON.stringify({ patientId }) }),
  },
  healthRecords: {
    get: (patientId: string) => request(`/health-records/${patientId}`),
    update: (data: any) => request('/health-records', { method: 'POST', body: JSON.stringify(data) }),
  },
  vitals: {
    get: (patientId: string) => request(`/vitals/${patientId}`),
    create: (data: any) => request('/vitals', { method: 'POST', body: JSON.stringify(data) }),
  },
  travel: {
    getActivities: () => request('/travel/activities'),
    getItinerary: (patientId: string) => request(`/itinerary/${patientId}`),
    saveItinerary: (activityIds: string[]) => request('/itinerary', { method: 'POST', body: JSON.stringify({ activityIds }) }),
  },
  consultations: {
    submitFeedback: (data: { doctorId: string, rating: number, comment?: string }) => 
      request('/consultation/feedback', { method: 'POST', body: JSON.stringify(data) }),
  },
};
