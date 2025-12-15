// Re-export do Platform X Auth como auth principal
export { 
  usePlatformXAuth as useAuth, 
  PlatformXAuthProvider as AuthProvider,
  type PlatformXUser,
  type PlatformXSession,
  type PlatformXToken,
  type AppRole,
} from './usePlatformXAuth';
