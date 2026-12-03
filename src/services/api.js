// Toute la logique Firebase est ici : les composants restent simples.
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut
} from 'firebase/auth'
import {
  collection, doc, onSnapshot, query, where, runTransaction, serverTimestamp, increment
} from 'firebase/firestore'
import { auth, db, ALLOWED_DOMAINS } from '../firebase'

const isUniversityEmail = (email) => {
  const e = email.trim().toLowerCase()
  return ALLOWED_DOMAINS.some((d) => e.endsWith('@' + d) || e.endsWith('.' + d))
}

export async function register(email, password) {
  if (!isUniversityEmail(email)) throw new Error('Utilisez votre adresse email universitaire (@um6p.ma).')
  await createUserWithEmailAndPassword(auth, email.trim(), password)
}

export const login = (email, password) => signInWithEmailAndPassword(auth, email.trim(), password)
export const logout = () => signOut(auth)

// Événements en temps réel (les compteurs se mettent à jour sans recharger)
export function watchEvents(callback, onError) {
  return onSnapshot(collection(db, 'events'),
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), onError)
}

// Votes de l'utilisateur connecté : { eventId: 'yes' | 'no' }
export function watchMyVotes(uid, callback, onError) {
  const q = query(collection(db, 'votes'), where('userId', '==', uid))
  return onSnapshot(q, (snap) => {
    const votes = {}
    snap.docs.forEach((d) => { votes[d.data().eventId] = d.data().vote })
    callback(votes)
  }, onError)
}

// Un vote = 1 document "eventId_userId" + 1 compteur incrémenté, dans UNE transaction.
// L'identifiant du document rend un second vote impossible.
export async function castVote(eventId, choice) {
  const uid = auth.currentUser?.uid
  if (!uid) throw new Error('Connectez-vous pour voter.')
  const voteRef = doc(db, 'votes', `${eventId}_${uid}`)
  const eventRef = doc(db, 'events', eventId)

  await runTransaction(db, async (tx) => {
    if ((await tx.get(voteRef)).exists()) throw new Error('Vous avez déjà voté pour cet événement.')
    tx.set(voteRef, { eventId, userId: uid, vote: choice, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
    tx.update(eventRef, { [choice === 'yes' ? 'yesVotes' : 'noVotes']: increment(1), updatedAt: serverTimestamp() })
  })
}

// Messages d'erreur lisibles en français
export function explain(err) {
  const map = {
    'auth/invalid-credential': 'Email ou mot de passe incorrect.',
    'auth/email-already-in-use': 'Un compte existe déjà avec cette adresse. Connectez-vous.',
    'auth/weak-password': 'Mot de passe trop court (6 caractères minimum).',
    'auth/invalid-email': 'Adresse email invalide.',
    'auth/too-many-requests': 'Trop d’essais. Patientez quelques minutes.',
    'permission-denied': 'Accès refusé. Vérifiez que vous utilisez votre email universitaire.'
  }
  return map[err.code] || err.message
}
