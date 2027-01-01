"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { SignupForm } from "@/components/auth/SignupForm";
import { XIcon } from "@/components/icons";

type Mode = "login" | "signup";

const AuthModalContext = createContext<(mode: Mode) => void>(() => {});

/**
 * Landing page login / sign-up popup. Wrap the page in it; `OpenAuthButton` opens it.
 * Native <dialog>: focus stays inside, Esc closes it, the page behind is inert. Clicking the
 * backdrop or ✕ also closes it. The two forms switch in place; after sign-up it shows login
 * with an "Account created" note. Logging in goes on to Home as usual.
 */
export function AuthModalProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("signup");
  const [registered, setRegistered] = useState(false);

  const openAs = useCallback((next: Mode) => {
    setMode(next);
    setRegistered(false);
    setOpen(true);
  }, []);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <AuthModalContext.Provider value={openAs}>
      {children}
      <dialog
        ref={ref}
        data-brand="manova"
        aria-label={mode === "login" ? "Log in" : "Create your account"}
        onClose={() => setOpen(false)} // Esc
        onClick={(e) => e.target === e.currentTarget && setOpen(false)} // click on the backdrop
        className="m-auto w-[calc(100%-2rem)] max-w-[420px] rounded-[22px] border border-[#e6e3f5] bg-white p-0 text-ink shadow-[0_30px_60px_-28px_rgba(40,30,120,0.45)] backdrop:bg-[#1b1550]/35 backdrop:backdrop-blur-[3px] open:animate-[confirm-in_160ms_ease-out]"
      >
        <div className="relative p-7 md:p-9">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="absolute top-3.5 right-3.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink-3 hover:bg-panel hover:text-ink"
          >
            <XIcon size={16} />
          </button>
          {/* Mounted only while open, so each opening starts with an empty form */}
          {open &&
            (mode === "login" ? (
              <LoginForm
                key="login"
                registered={registered}
                onSignup={() => openAs("signup")}
              />
            ) : (
              <SignupForm
                key="signup"
                onLogin={() => openAs("login")}
                onRegistered={() => {
                  setMode("login");
                  setRegistered(true);
                }}
              />
            ))}
        </div>
      </dialog>
    </AuthModalContext.Provider>
  );
}

/** A button that opens the landing popup on login or sign-up. */
export function OpenAuthButton({
  mode,
  className,
  children,
}: {
  mode: Mode;
  className: string;
  children: ReactNode;
}) {
  const open = useContext(AuthModalContext);
  return (
    <button
      type="button"
      onClick={() => open(mode)}
      className={`cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
}
