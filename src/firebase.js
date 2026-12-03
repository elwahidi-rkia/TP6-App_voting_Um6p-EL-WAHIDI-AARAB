// Initialisation Firebase (projet tp6-voting)
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const app = initializeApp({
  apiKey: 'AIzaSyBeXeQ27DyKo36wSgh6eDRjxC3t_gAsVdc',
  authDomain: 'tp6-voting.firebaseapp.com',
  projectId: 'tp6-voting',
  storageBucket: 'tp6-voting.firebasestorage.app',
  messagingSenderId: '49549460693',
  appId: '1:49549460693:web:0c34d3edf3c5badbcb0e5c'
})

export const auth = getAuth(app)
export const db = getFirestore(app)

// Domaines d'email acceptés (doivent correspondre à firestore.rules)
export const ALLOWED_DOMAINS = ['um6p.ma', 'uca.ac.ma']