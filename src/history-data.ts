import { db, auth } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  doc,
  deleteDoc,
} from "firebase/firestore";

// keep the analytics history
export async function saveAnalysis(report: string, stats: any) {
  const user = auth.currentUser;
  if (!user) return;

  await addDoc(collection(db, "users", user.uid, "analyses"), {
    report,
    totalRevenue: stats.totalRevenue,
    returnRate: stats.returnRate,
    createdAt: serverTimestamp(),
  });
}

// read the history, sort by the time
export async function getAnalyses() {
  const user = auth.currentUser;
  if (!user) return [];

  const q = query(
    collection(db, "users", user.uid, "analyses"),
    orderBy("createdAt", "desc"),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}
// delete function
export async function deleteAnalysis(id: string) {
  const user = auth.currentUser;
  if (!user) return;
  await deleteDoc(doc(db, "users", user.uid, "analyses", id));
}
