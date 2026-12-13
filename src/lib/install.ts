export function shouldShowInstallPrompt(s: {
  learnedCount: number;
  dismissed: boolean;
  standalone: boolean;
}): boolean {
  return s.learnedCount >= 1 && !s.dismissed && !s.standalone;
}

export function isIOS(ua: string): boolean {
  return /iPhone|iPad|iPod/.test(ua);
}
