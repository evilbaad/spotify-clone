import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  avatarFromName,
  classifyIdentifier,
  generateUserId,
  generateUsername,
  hashPassword,
  isValidEmail,
  isValidPhone,
  normalizePhone,
  verifyPassword,
} from '@/data/auth';

const USERS_KEY = '@noila/auth/users';
const SESSION_KEY = '@noila/auth/session';

export type AuthProvider = 'email' | 'phone' | 'google' | 'apple';

export interface StoredUser {
  id: string;
  // Either email OR phone is required, both may coexist.
  email?: string;
  phone?: string;
  passwordHash: string; // empty string for social-mock providers
  name: string; // display name (only identity visible in UI)
  username: string; // auto-generated, never shown in UI
  avatar: string;
  provider: AuthProvider;
  createdAt: number;
}

export interface SignUpPayload {
  identifier: string; // email or phone (raw input)
  password: string;
  name: string;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export type AuthError =
  | 'invalid-email'
  | 'invalid-phone'
  | 'invalid-identifier'
  | 'password-too-short'
  | 'name-required'
  | 'identifier-exists'
  | 'no-user'
  | 'wrong-password'
  | 'not-authenticated'
  | 'unknown';

export interface AuthResult {
  ok: boolean;
  error?: AuthError;
  user?: StoredUser;
}

interface AuthContextType {
  hydrated: boolean;
  currentUser: StoredUser | null;
  isAuthenticated: boolean;
  users: StoredUser[]; // raw list (consumers should NEVER render email/phone/username)
  signUp: (payload: SignUpPayload) => Promise<AuthResult>;
  login: (payload: LoginPayload) => Promise<AuthResult>;
  loginWithProvider: (provider: 'google' | 'apple') => Promise<AuthResult>;
  logout: () => Promise<void>;
  switchToUser: (userId: string) => Promise<AuthResult>;
  updateProfile: (
    patch: Partial<Pick<StoredUser, 'name' | 'avatar'>>
  ) => Promise<void>;
  errorMessage: (e: AuthError) => string;
}

const AuthContext = createContext<AuthContextType | null>(null);

function findByIdentifier(users: StoredUser[], idRaw: string): StoredUser | undefined {
  const kind = classifyIdentifier(idRaw);
  if (kind === 'email') {
    const lower = idRaw.trim().toLowerCase();
    return users.find(u => u.email?.toLowerCase() === lower);
  }
  if (kind === 'phone') {
    const n = normalizePhone(idRaw);
    return users.find(u => u.phone && normalizePhone(u.phone) === n);
  }
  return undefined;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<StoredUser[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const firstHydrate = useRef(true);

  // hydrate
  useEffect(() => {
    (async () => {
      try {
        const [rawUsers, rawSession] = await Promise.all([
          AsyncStorage.getItem(USERS_KEY),
          AsyncStorage.getItem(SESSION_KEY),
        ]);
        if (rawUsers) {
          try {
            const parsed = JSON.parse(rawUsers) as StoredUser[];
            if (Array.isArray(parsed)) {
              // Migrate away from ui-avatars.com URLs that baked initials
              // into the image. Clearing avatar lets the local green-disc
              // + getInitials() renderer take over.
              const migrated = parsed.map(u =>
                u.avatar?.includes('ui-avatars.com') ? { ...u, avatar: '' } : u
              );
              setUsers(migrated);
            }
          } catch {}
        }
        if (rawSession) setCurrentUserId(rawSession);
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  // persist users list
  useEffect(() => {
    if (!hydrated) return;
    if (firstHydrate.current) {
      firstHydrate.current = false;
      return;
    }
    AsyncStorage.setItem(USERS_KEY, JSON.stringify(users)).catch(() => {});
  }, [users, hydrated]);

  // persist session
  useEffect(() => {
    if (!hydrated) return;
    if (currentUserId)
      AsyncStorage.setItem(SESSION_KEY, currentUserId).catch(() => {});
    else AsyncStorage.removeItem(SESSION_KEY).catch(() => {});
  }, [currentUserId, hydrated]);

  const currentUser = useMemo(
    () => users.find(u => u.id === currentUserId) || null,
    [users, currentUserId]
  );

  const signUp = useCallback(
    async ({ identifier, password, name }: SignUpPayload): Promise<AuthResult> => {
      const trimmedName = name.trim();
      if (!trimmedName) return { ok: false, error: 'name-required' };

      const kind = classifyIdentifier(identifier);
      if (kind === 'invalid') {
        return {
          ok: false,
          error: identifier.includes('@') ? 'invalid-email' : 'invalid-identifier',
        };
      }
      if (password.length < 6) return { ok: false, error: 'password-too-short' };

      if (findByIdentifier(users, identifier)) {
        return { ok: false, error: 'identifier-exists' };
      }

      const user: StoredUser = {
        id: generateUserId(),
        email: kind === 'email' ? identifier.trim().toLowerCase() : undefined,
        phone: kind === 'phone' ? normalizePhone(identifier) : undefined,
        passwordHash: hashPassword(password),
        name: trimmedName,
        username: generateUsername(),
        avatar: avatarFromName(trimmedName),
        provider: kind,
        createdAt: Date.now(),
      };
      setUsers(prev => [...prev, user]);
      setCurrentUserId(user.id);
      return { ok: true, user };
    },
    [users]
  );

  const login = useCallback(
    async ({ identifier, password }: LoginPayload): Promise<AuthResult> => {
      const kind = classifyIdentifier(identifier);
      if (kind === 'invalid') return { ok: false, error: 'invalid-identifier' };
      const user = findByIdentifier(users, identifier);
      if (!user) return { ok: false, error: 'no-user' };
      if (!verifyPassword(password, user.passwordHash)) {
        return { ok: false, error: 'wrong-password' };
      }
      setCurrentUserId(user.id);
      return { ok: true, user };
    },
    [users]
  );

  // Mock social login: creates a deterministic user on first use, then logs in.
  const loginWithProvider = useCallback(
    async (provider: 'google' | 'apple'): Promise<AuthResult> => {
      const mockId =
        provider === 'google' ? 'alex.morgan@gmail.com' : 'alex.morgan@icloud.com';
      const mockName =
        provider === 'google' ? 'Alex Morgan' : 'Alex Morgan';
      const existing = users.find(u => u.email === mockId);
      if (existing) {
        setCurrentUserId(existing.id);
        return { ok: true, user: existing };
      }
      const user: StoredUser = {
        id: generateUserId(),
        email: mockId,
        passwordHash: '',
        name: mockName,
        username: generateUsername(),
        avatar: avatarFromName(mockName),
        provider,
        createdAt: Date.now(),
      };
      setUsers(prev => [...prev, user]);
      setCurrentUserId(user.id);
      return { ok: true, user };
    },
    [users]
  );

  const logout = useCallback(async () => {
    setCurrentUserId(null);
  }, []);

  const switchToUser = useCallback(
    async (userId: string): Promise<AuthResult> => {
      const target = users.find(u => u.id === userId);
      if (!target) return { ok: false, error: 'no-user' };
      setCurrentUserId(userId);
      return { ok: true, user: target };
    },
    [users]
  );

  const updateProfile = useCallback(
    async (patch: Partial<Pick<StoredUser, 'name' | 'avatar'>>) => {
      setUsers(prev =>
        prev.map(u =>
          u.id === currentUserId
            ? {
                ...u,
                name: patch.name?.trim() || u.name,
                avatar: patch.avatar?.trim() || u.avatar,
              }
            : u
        )
      );
    },
    [currentUserId]
  );

  const errorMessage = useCallback((e: AuthError): string => {
    switch (e) {
      case 'invalid-email': return 'Please enter a valid email address.';
      case 'invalid-phone': return 'Please enter a valid phone number.';
      case 'invalid-identifier': return 'Enter a valid email or phone number.';
      case 'password-too-short': return 'Password must be at least 6 characters.';
      case 'name-required': return 'Please enter a display name.';
      case 'identifier-exists': return 'An account with this email or phone already exists.';
      case 'no-user': return 'No account found. Try signing up.';
      case 'wrong-password': return 'Incorrect password. Try again.';
      case 'not-authenticated': return 'Please log in to continue.';
      default: return 'Something went wrong. Please try again.';
    }
  }, []);

  const value: AuthContextType = {
    hydrated,
    currentUser,
    isAuthenticated: !!currentUser,
    users,
    signUp,
    login,
    loginWithProvider,
    logout,
    switchToUser,
    updateProfile,
    errorMessage,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

// Validation helpers re-exported for auth forms.
export { isValidEmail, isValidPhone, classifyIdentifier };
