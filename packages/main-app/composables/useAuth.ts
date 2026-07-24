import type { IUser, IRole, IPermission } from "@scene-ai/shared-types";

interface AuthState {
  user: (IUser & { role?: IRole }) | null;
  token: string | null;
  isGuest: boolean;
  loading: boolean;
}

const state = reactive<AuthState>({
  user: null,
  token: null,
  isGuest: false,
  loading: false,
});

/** 通用：将登录响应的 user + permissions 组装进 state.user.role */
function buildRole(userData: IUser & { role?: string; permissions?: IPermission[] }): IRole {
  return {
    id: userData.roleId,
    name: userData.role ?? "",
    isSystem: false,
    permissions: userData.permissions ?? [],
  };
}

export function useAuth() {
  const login = async (email: string, password: string) => {
    state.loading = true;
    try {
      const data = await $fetch<{ user: IUser & { role: string; permissions?: IPermission[] }; token: string }>("/api/auth/login", {
        method: "POST",
        body: { email, password },
      });
      state.user = {
        ...data.user,
        role: buildRole(data.user),
      };
      state.token = data.token;
      state.isGuest = false;

      if (import.meta.client) {
        localStorage.setItem("scene-ai-token", data.token);
      }
    } finally {
      state.loading = false;
    }
  };

  /**
   * 游客登录：服务端内置宾客 Token（.env SCENE_GUEST_TOKEN），客户端无需传参
   * 游客权限由 SCENE_GUEST_PERMISSIONS 环境变量运行时控制
   */
  const loginAsGuest = async () => {
    state.loading = true;
    try {
      const data = await $fetch<{ user: IUser & { role: string; permissions?: IPermission[] }; token: string }>("/api/auth/guest", {
        method: "POST",
      });

      state.user = {
        ...data.user,
        role: buildRole(data.user),
      };
      state.token = data.token;
      state.isGuest = true;

      if (import.meta.client) {
        localStorage.setItem("scene-ai-token", data.token);
      }
    } finally {
      state.loading = false;
    }
  };

  const setToken = (token: string) => {
    state.token = token;
    state.isGuest = false;
    if (import.meta.client) {
      localStorage.setItem("scene-ai-token", token);
    }
  };

  const loadStoredToken = () => {
    if (import.meta.client) {
      const stored = localStorage.getItem("scene-ai-token");
      if (stored) state.token = stored;
    }
  };

  const logout = () => {
    state.user = null;
    state.token = null;
    state.isGuest = false;
    if (import.meta.client) {
      localStorage.removeItem("scene-ai-token");
    }
    navigateTo("/login");
  };

  return {
    ...toRefs(state),
    login,
    loginAsGuest,
    setToken,
    loadStoredToken,
    logout,
    isAuthenticated: computed(() => !!state.token),
  };
}