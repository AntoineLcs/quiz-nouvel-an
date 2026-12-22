// Connexion Firebase partagée par la télé et les téléphones.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, set, update, onValue, remove, get } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDNt6Jpgsa30QJW5hTQt0O5cgSEtL1kD_g",
  authDomain: "quizz-nouvel-an.firebaseapp.com",
  databaseURL: "https://quizz-nouvel-an-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "quizz-nouvel-an",
  storageBucket: "quizz-nouvel-an.firebasestorage.app",
  messagingSenderId: "273524340651",
  appId: "1:273524340651:web:3d5eaa6a75fe795f13c4ee"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const r = p => ref(db, "game/" + p);

export const put = (p, v) => set(r(p), v);
export const patch = (p, v) => update(r(p), v);
export const del = p => remove(r(p));
export const read = async p => (await get(r(p))).val();
export const watch = (p, fn) => onValue(r(p), s => fn(s.val()));
export const watchOnline = fn => onValue(ref(db, ".info/connected"), s => fn(!!s.val()));
