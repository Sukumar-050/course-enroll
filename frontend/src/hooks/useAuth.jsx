import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useRef,
  useState
} from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { authService } from '../services/auth.service.js';
import { getAccessToken, setAccessToken } from '../services/api.js';

const AuthContext = createContext(null);
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notificationVersion, setNotificationVersion] = useState(0);
  const [liveNotifications, setLiveNotifications] = useState([]);
  const bootstrappedRef = useRef(false);
  const mountedRef = useRef(false);

  function applySession(session) {
    setAccessToken(session.accessToken);
    startTransition(() => {
      setUser(session.user);
    });
  }

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (bootstrappedRef.current) {
      return undefined;
    }

    bootstrappedRef.current = true;

    async function bootSession() {
      try {
        const existingToken = getAccessToken();

        if (existingToken) {
          try {
            const me = await authService.me();
            if (mountedRef.current) {
              setUser(me);
            }
          } catch {
            setAccessToken('');
          }
        } else {
          const session = await authService.refresh().catch(() => null);

          if (mountedRef.current && session) {
            applySession(session);
          }
        }
      } finally {
        if (mountedRef.current) {
          setReady(true);
        }
      }
    }

    bootSession();

    return undefined;
  }, []);

  useEffect(() => {
    const token = getAccessToken();

    if (!user || !token) {
      return undefined;
    }

    const socket = io(SOCKET_URL, {
      auth: {
        token
      },
      transports: ['websocket']
    });

    socket.on('notification:new', (notification) => {
      setLiveNotifications((current) => [notification, ...current].slice(0, 8));
      setNotificationVersion((value) => value + 1);
      toast.success(notification.title, {
        duration: 4000
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [user?._id]);

  async function login(payload) {
    setBusy(true);

    try {
      const session = await authService.login(payload);
      applySession(session);
      return session.user;
    } finally {
      setBusy(false);
    }
  }

  async function register(payload) {
    setBusy(true);

    try {
      const session = await authService.register(payload);
      applySession(session);
      return session.user;
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);

    try {
      await authService.logout().catch(() => null);
      setAccessToken('');
      setUser(null);
      setLiveNotifications([]);
    } finally {
      setBusy(false);
    }
  }

  async function refreshProfile() {
    const me = await authService.me();
    setUser(me);
    return me;
  }

  const value = {
    user,
    ready,
    busy,
    liveNotifications,
    notificationVersion,
    accessToken: getAccessToken(),
    login,
    register,
    logout,
    refreshProfile,
    setUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
