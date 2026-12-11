import { getFirestore } from "firebase/firestore";
import { firebaseApp } from "./firebaseAuth";

export const firebaseFirestore = getFirestore(firebaseApp);
