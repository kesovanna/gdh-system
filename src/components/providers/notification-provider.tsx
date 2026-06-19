"use client";

import { useEffect } from "react";
import Pusher from "pusher-js";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import { BellRing } from "lucide-react";

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { lang } = useLanguage();

  useEffect(() => {
    const pusherKey = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const pusherCluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;

    if (!pusherKey || !pusherCluster) {
      console.log("Pusher disabled: Missing NEXT_PUBLIC_PUSHER_KEY or NEXT_PUBLIC_PUSHER_CLUSTER");
      return;
    }

    try {
      const pusher = new Pusher(pusherKey, {
        cluster: pusherCluster,
      });

      const channel = pusher.subscribe("gdh-notifications");
      
      channel.bind("new-concession", (data: any) => {
        toast(lang === "KH" ? data.titleKh : data.titleEn, {
          description: data.message,
          icon: <BellRing className="h-4 w-4 text-emerald-500" />,
          duration: 8000,
          action: {
            label: lang === "KH" ? "មើល" : "View",
            onClick: () => window.location.href = data.path,
          },
        });
      });

      return () => {
        pusher.unsubscribe("gdh-notifications");
        pusher.disconnect();
      };
    } catch (error) {
      console.error("Failed to initialize Pusher:", error);
    }
  }, [lang]);

  return <>{children}</>;
}
