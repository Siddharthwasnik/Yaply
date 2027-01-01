export interface FormattedAuthError {
  code: string;
  message: string;
  unauthorizedHost?: string;
  localLoopbackFixUrl?: string;
  firebaseSettingsUrl?: string;
}

export interface AuthLocationContext {
  hostname?: string;
  port?: string;
  protocol?: string;
  pathname?: string;
  search?: string;
}

export function extractFirebaseAuthCode(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const rawCode = (error as { code?: unknown }).code;
    if (typeof rawCode === 'string' && rawCode.trim()) {
      return rawCode.trim();
    }
  }
  if (error instanceof Error) {
    const match = error.message.match(/\((auth\/[a-z0-9-]+)\)/i);
    if (match?.[1]) {
      return match[1].toLowerCase();
    }
  }
  return '';
}

export function formatFirebaseAuthError(
  error: unknown,
  projectId: string,
  location?: AuthLocationContext,
): FormattedAuthError {
  const code = extractFirebaseAuthCode(error);
  const hostname = location?.hostname?.trim() || '';
  const firebaseSettingsUrl = projectId
    ? `https://console.firebase.google.com/project/${projectId}/authentication/settings`
    : undefined;

  if (code === 'auth/unauthorized-domain') {
    if (hostname === '127.0.0.1') {
      const protocol = location?.protocol || 'http:';
      const portSegment = location?.port ? `:${location.port}` : '';
      const pathSegment = `${location?.pathname || '/'}${location?.search || ''}`;
      const localLoopbackFixUrl = `${protocol}//localhost${portSegment}${pathSegment}`;
      return {
        code,
        unauthorizedHost: hostname,
        localLoopbackFixUrl,
        firebaseSettingsUrl,
        message:
          'Google Sign-In is blocked on 127.0.0.1 because Firebase authorizes localhost instead. Switch to localhost or add 127.0.0.1 to Firebase Authorized domains.',
      };
    }

    const hostLabel = hostname || 'this domain';
    return {
      code,
      unauthorizedHost: hostname || undefined,
      firebaseSettingsUrl,
      message: `Domain "${hostLabel}" is not authorized for Google Sign-In. Add "${hostLabel}" in Firebase Console under Authentication > Settings > Authorized domains.`,
    };
  }

  if (code === 'auth/popup-blocked') {
    return {
      code,
      message: 'Sign-in popup was blocked by your browser. Allow popups for this site and try again.',
    };
  }

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return {
      code,
      message: 'Google Sign-In popup was closed before completing sign-in. Try again when ready.',
    };
  }

  if (error instanceof Error && error.message.trim()) {
    return { code, message: error.message.trim() };
  }

  return {
    code,
    message: 'Google sign-in was cancelled or blocked by your browser.',
  };
}
