/**
 * 带认证的 API 请求封装
 * 自动从 useAuth() 获取 Token 并附加到 Authorization 请求头
 * 用法：const api = useApi(); await api.get("/api/xxx"); await api.post("/api/xxx", body);
 */
export function useApi() {
  const { token } = useAuth();

function headers(extra?: Record<string, string>): Record<string, string> {
  const h: Record<string, string> = { ...extra };
  if (token.value) {
    h.Authorization = `Bearer ${token.value}`;
  }
  return h;
}

/** 将 params 对象转为 URL 查询字符串 */
function toQuery(params?: Record<string, string | number>): string {
  if (!params) return "";
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    qs.set(k, String(v));
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

return {
  get<T = unknown>(url: string, params?: Record<string, string | number>) {
    return $fetch<T>(url, {
      method: "GET",
      headers: headers(),
      query: params,
    });
  },

  post<T = unknown>(url: string, body?: unknown) {
    return $fetch<T>(url, {
      method: "POST",
      headers: headers({ "Content-Type": "application/json" }),
      body,
    });
  },

  put<T = unknown>(url: string, body?: unknown) {
    return $fetch<T>(url, {
      method: "PUT",
      headers: headers({ "Content-Type": "application/json" }),
      body,
    });
  },

  delete<T = unknown>(url: string, params?: Record<string, string | number>) {
    return $fetch<T>(url, {
      method: "DELETE",
      headers: headers(),
      query: params,
    });
  },

  /** 获取当前 Token，供 fetch() 等原生调用使用 */
  getToken(): string | null {
    return token.value;
  },

  /** multipart 文件上传 */
  upload<T = unknown>(url: string, formData: FormData) {
    return $fetch<T>(url, {
      method: "POST",
      headers: headers(),
      body: formData,
    });
  },
  };
}
