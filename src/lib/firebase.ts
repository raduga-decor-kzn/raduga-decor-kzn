import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { AppMode, ServiceScope } from '../data/catalog';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export const BOOTSTRAPPED_ADMIN_EMAIL = 'iliakuryshev.252013@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export type LeadStatus = 'new' | 'in_progress' | 'completed';

export interface LeadRecord {
  id: string;
  mode: AppMode;
  materialId: string;
  materialName: string;
  serviceScope: ServiceScope;
  areaSqm: number;
  estimatedMin: number;
  estimatedMax: number;
  customerName: string;
  phone: string;
  comment?: string;
  status: LeadStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CreateLeadPayload {
  mode: AppMode;
  materialId: string;
  materialName: string;
  serviceScope: ServiceScope;
  areaSqm: number;
  estimatedMin: number;
  estimatedMax: number;
  customerName: string;
  phone: string;
  comment: string;
}

// Synchronized verbatim with firebase-blueprint.json
export const LEAD_CONSTRAINTS = {
  materialIdPattern: /^[a-zA-Z0-9_-]+$/,
  materialIdMax: 64,
  materialNameMax: 120,
  customerNameMin: 2,
  customerNameMax: 100,
  phonePattern: /^[0-9+()\-\s]{7,32}$/,
  phoneMin: 7,
  phoneMax: 32,
  commentMax: 500,
  areaMin: 1,
  areaMax: 5000,
} as const;

export function validateLeadInput(payload: CreateLeadPayload): string | null {
  const name = payload.customerName.trim();
  const phone = payload.phone.trim();
  const comment = payload.comment.trim();
  const digitCount = phone.replace(/\D/g, '').length;

  if (name.length < LEAD_CONSTRAINTS.customerNameMin || name.length > LEAD_CONSTRAINTS.customerNameMax) {
    return 'Укажите имя (от 2 до 100 символов).';
  }
  if (
    phone.length < LEAD_CONSTRAINTS.phoneMin ||
    phone.length > LEAD_CONSTRAINTS.phoneMax ||
    !LEAD_CONSTRAINTS.phonePattern.test(phone) ||
    digitCount < 10
  ) {
    return 'Введите корректный номер телефона или WhatsApp (не менее 10 цифр).';
  }
  if (payload.areaSqm < LEAD_CONSTRAINTS.areaMin || payload.areaSqm > LEAD_CONSTRAINTS.areaMax) {
    return 'Площадь должна быть от 1 до 5 000 м².';
  }
  if (comment.length > LEAD_CONSTRAINTS.commentMax) {
    return 'Комментарий не должен превышать 500 символов.';
  }
  if (!LEAD_CONSTRAINTS.materialIdPattern.test(payload.materialId)) {
    return 'Выбран некорректный материал.';
  }
  return null;
}

export async function createLead(payload: CreateLeadPayload): Promise<string> {
  const validationError = validateLeadInput(payload);
  if (validationError) {
    throw new Error(validationError);
  }

  const trimmedComment = payload.comment.trim().slice(0, LEAD_CONSTRAINTS.commentMax);
  const path = 'leads';

  const docData: Record<string, unknown> = {
    mode: payload.mode,
    materialId: payload.materialId.slice(0, LEAD_CONSTRAINTS.materialIdMax),
    materialName: payload.materialName.trim().slice(0, LEAD_CONSTRAINTS.materialNameMax),
    serviceScope: payload.serviceScope,
    areaSqm: Math.round(payload.areaSqm),
    estimatedMin: Math.round(payload.estimatedMin),
    estimatedMax: Math.round(payload.estimatedMax),
    customerName: payload.customerName.trim().slice(0, LEAD_CONSTRAINTS.customerNameMax),
    phone: payload.phone.trim().slice(0, LEAD_CONSTRAINTS.phoneMax),
    status: 'new',
    createdAt: serverTimestamp(),
  };

  if (trimmedComment.length > 0) {
    docData.comment = trimmedComment;
  }

  try {
    const docRef = await addDoc(collection(db, path), docData);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function isVerifiedAdmin(user: User | null): boolean {
  if (!user) return false;
  return user.email === BOOTSTRAPPED_ADMIN_EMAIL && user.emailVerified === true;
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutManager(): Promise<void> {
  await signOut(auth);
}

export async function fetchLeadsForAdmin(): Promise<LeadRecord[]> {
  if (!auth.currentUser) {
    throw new Error('Требуется вход в кабинет менеджера.');
  }
  const path = 'leads';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => {
      const d = item.data();
      return {
        id: item.id,
        mode: d.mode === 'construction' ? 'construction' : 'renovation',
        materialId: String(d.materialId ?? ''),
        materialName: String(d.materialName ?? ''),
        serviceScope:
          d.serviceScope === 'material' || d.serviceScope === 'design_pack'
            ? d.serviceScope
            : 'turnkey',
        areaSqm: Number(d.areaSqm ?? 0),
        estimatedMin: Number(d.estimatedMin ?? 0),
        estimatedMax: Number(d.estimatedMax ?? 0),
        customerName: String(d.customerName ?? ''),
        phone: String(d.phone ?? ''),
        comment: typeof d.comment === 'string' ? d.comment : undefined,
        status:
          d.status === 'in_progress' || d.status === 'completed' ? d.status : 'new',
        createdAt: d.createdAt ?? null,
        updatedAt: d.updatedAt ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateLeadStatus(leadId: string, status: LeadStatus): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('Требуется вход в кабинет менеджера.');
  }
  const path = `leads/${leadId}`;
  try {
    await updateDoc(doc(db, 'leads', leadId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
