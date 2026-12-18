"use client";

import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { logout } from "@/app/logout/actions";

export default function LogoutButton() {
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    queryClient.clear();
    await logout();
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      aria-label="Log out"
      className="text-[#999999] hover:text-[#CC0000] hover:bg-[#FFF0F0] transition-colors p-2 shrink-0"
      title="Log out"
    >
      <LogOut className="w-4 h-4" />
    </button>
  );
}