import DashboardLayout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, Mail, Shield, PenLine, Save, X, Crown, Key, Eye, EyeOff } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/contexts/ThemeContext";

export default function ProfilePage() {
  const { data: userData, isLoading } = useQuery({
    queryKey: ["/api/auth/me"],
    queryFn: () => api.getCurrentUser(),
  });

  const user = userData?.user;
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [showPasswordEdit, setShowPasswordEdit] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { theme } = useTheme();

  const updateMutation = useMutation({
    mutationFn: async (name: string) => {
      const token = localStorage.getItem("auth_token");
      const response = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update profile");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      setIsEditing(false);
      toast({ title: "Profile updated! ✨", description: "Your changes have been saved." });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Error", description: error.message || "Failed to update profile" });
    },
  });

  const passwordMutation = useMutation({
    mutationFn: async (data: { currentPassword: string; newPassword: string }) => {
      const token = localStorage.getItem("auth_token");
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to change password");
      }
      return response.json();
    },
    onSuccess: () => {
      setShowPasswordEdit(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast({ title: "Password changed! 🔒", description: "Your password has been updated." });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Error", description: error.message || "Failed to change password" });
    },
  });

  const handleEdit = () => {
    setEditName(user?.name || "");
    setIsEditing(true);
  };

  const handleSave = () => {
    updateMutation.mutate(editName);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditName("");
  };

  const handlePasswordChange = () => {
    if (newPassword !== confirmPassword) {
      toast({ variant: "destructive", title: "Error", description: "New passwords don't match" });
      return;
    }
    if (newPassword.length < 6) {
      toast({ variant: "destructive", title: "Error", description: "Password must be at least 6 characters" });
      return;
    }
    passwordMutation.mutate({ currentPassword, newPassword });
  };

  // Get initials for avatar
  const getInitials = () => {
    if (user?.name) {
      const parts = user.name.split(" ");
      if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
      }
      return user.name.substring(0, 2).toUpperCase();
    }
    return user?.username?.substring(0, 2).toUpperCase() || "U";
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-full">Loading profile...</div>
      </DashboardLayout>
    );
  }

  const isPro = user?.plan === "pro";
  const isDark = theme === "dark";

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8 max-w-4xl mx-auto">
        <div>
          <h1 className={`text-3xl font-bold ${isDark ? "text-white" : "text-slate-900"}`}>Profile</h1>
          <p className={`mt-1 ${isDark ? "text-slate-400" : "text-slate-500"}`}>Manage your personal information</p>
        </div>

        {/* Profile Header */}
        <div className={`flex items-center gap-6 p-6 rounded-xl border shadow-sm ${isDark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"}`}>
          <Avatar className="w-24 h-24 border-4 shadow-lg text-2xl" style={{ borderColor: isDark ? '#334155' : 'white' }}>
            <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold">
              {getInitials()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className={`text-2xl font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                {user?.name || user?.username}
              </h2>
              {isPro && (
                <span className="px-2 py-0.5 bg-gradient-to-r from-amber-400 to-amber-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                  <Crown className="w-3 h-3" /> PRO
                </span>
              )}
            </div>
            <p className={`capitalize ${isDark ? "text-slate-400" : "text-slate-500"}`}>{user?.role || "User"}</p>
            <div className={`flex items-center gap-2 mt-2 text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              <Mail className="w-4 h-4" /> {user?.email}
            </div>
          </div>
          {!isEditing ? (
            <Button onClick={handleEdit} className="bg-indigo-600 hover:bg-indigo-700">
              <PenLine className="w-4 h-4 mr-2" /> Edit Profile
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={updateMutation.isPending} className="bg-green-600 hover:bg-green-700">
                <Save className="w-4 h-4 mr-2" /> Save
              </Button>
              <Button onClick={handleCancel} variant="outline">
                <X className="w-4 h-4 mr-2" /> Cancel
              </Button>
            </div>
          )}
        </div>

        {/* Settings Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Personal Info */}
          <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
            <CardHeader>
              <CardTitle className={`flex items-center gap-2 ${isDark ? "text-white" : ""}`}>
                <User className="w-5 h-5 text-indigo-600" /> Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className={isDark ? "text-white" : ""}>Full Name</Label>
                {isEditing ? (
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Enter your full name"
                    className={isDark ? "bg-slate-700 border-slate-600" : ""}
                  />
                ) : (
                  <Input value={user?.name || ""} readOnly className={isDark ? "bg-slate-700 border-slate-600" : ""} />
                )}
              </div>
              <div className="space-y-2">
                <Label className={isDark ? "text-white" : ""}>Username</Label>
                <Input value={user?.username || ""} readOnly className={`${isDark ? "bg-slate-700 border-slate-600" : "bg-slate-50"}`} />
                <p className="text-xs text-slate-500">Username cannot be changed</p>
              </div>
              <div className="space-y-2">
                <Label className={isDark ? "text-white" : ""}>Email</Label>
                <Input value={user?.email || ""} readOnly className={`${isDark ? "bg-slate-700 border-slate-600" : "bg-slate-50"}`} />
                <p className="text-xs text-slate-500">Email cannot be changed</p>
              </div>
            </CardContent>
          </Card>

          {/* Security / Password */}
          <Card className={isDark ? "bg-slate-800 border-slate-700" : ""}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className={`flex items-center gap-2 ${isDark ? "text-white" : ""}`}>
                  <Shield className="w-5 h-5 text-indigo-600" /> Security
                </CardTitle>
                {!showPasswordEdit && (
                  <Button variant="outline" size="sm" onClick={() => setShowPasswordEdit(true)}>
                    <Key className="w-4 h-4 mr-2" /> Change Password
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {showPasswordEdit ? (
                <>
                  <div className="space-y-2">
                    <Label className={isDark ? "text-white" : ""}>Current Password</Label>
                    <div className="relative">
                      <Input
                        type={showPasswords ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Enter current password"
                        className={isDark ? "bg-slate-700 border-slate-600" : ""}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className={isDark ? "text-white" : ""}>New Password</Label>
                    <Input
                      type={showPasswords ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className={isDark ? "bg-slate-700 border-slate-600" : ""}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className={isDark ? "text-white" : ""}>Confirm New Password</Label>
                    <Input
                      type={showPasswords ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className={isDark ? "bg-slate-700 border-slate-600" : ""}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowPasswords(!showPasswords)}
                      className={`text-sm flex items-center gap-1 ${isDark ? "text-slate-400" : "text-slate-500"}`}
                    >
                      {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      {showPasswords ? "Hide" : "Show"} passwords
                    </button>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button
                      onClick={handlePasswordChange}
                      disabled={passwordMutation.isPending}
                      className="bg-indigo-600 hover:bg-indigo-700"
                    >
                      {passwordMutation.isPending ? "Saving..." : "Update Password"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowPasswordEdit(false);
                        setCurrentPassword("");
                        setNewPassword("");
                        setConfirmPassword("");
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <div className={`p-4 rounded-lg ${isDark ? "bg-slate-700" : "bg-slate-50"}`}>
                    <div className="flex items-center gap-3">
                      <Key className="w-5 h-5 text-indigo-600" />
                      <div>
                        <p className={`font-medium ${isDark ? "text-white" : ""}`}>Password</p>
                        <p className={`text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>Last changed: Never</p>
                      </div>
                    </div>
                  </div>
                  <div className={`p-4 rounded-lg ${isPro ? (isDark ? "bg-amber-900/20 border border-amber-700" : "bg-amber-50 border border-amber-200") : (isDark ? "bg-slate-700" : "bg-slate-50")}`}>
                    <div className="flex items-center gap-2">
                      {isPro && <Crown className="w-5 h-5 text-amber-500" />}
                      <span className={`font-semibold ${isPro ? (isDark ? "text-amber-400" : "text-amber-700") : (isDark ? "text-white" : "")}`}>
                        {isPro ? "Pro Plan" : "Free Plan"}
                      </span>
                    </div>
                    {isPro ? (
                      <p className={`text-sm mt-1 ${isDark ? "text-amber-500" : "text-amber-600"}`}>3 public portfolios • Premium templates</p>
                    ) : (
                      <p className={`text-sm mt-1 ${isDark ? "text-slate-400" : "text-slate-500"}`}>1 public portfolio • Basic templates</p>
                    )}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
