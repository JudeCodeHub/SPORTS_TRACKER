"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { AuthBackgroundContext, type AuthBackground } from "./_components/auth-background-context";

const BACKGROUNDS: Record<AuthBackground, string> = {
  auth: "/Authentication/Auth.png",
  otp: "/Authentication/otp.jpg",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [background, setBackgroundState] = useState<AuthBackground>("auth");
  const setBackground = useCallback((bg: AuthBackground) => setBackgroundState(bg), []);

  return (
    <AuthBackgroundContext.Provider value={setBackground}>
      <div className="relative flex min-h-screen w-full items-center overflow-hidden bg-neutral-950 px-4 py-12">
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={background}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="absolute inset-0 hidden sm:block"
          >
            <Image
              src={BACKGROUNDS[background]}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 hidden bg-gradient-to-b from-black/50 via-black/55 to-black/70 sm:block" />

        <div
          className={`relative z-10 flex w-full justify-center sm:mx-6 lg:mx-16 ${
            background === "otp" ? "lg:justify-center" : "lg:mr-70 lg:justify-end"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={pathname}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </AuthBackgroundContext.Provider>
  );
}
