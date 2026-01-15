const API_BASE = "/api";

class APIClient {
    private getAuthHeader(): HeadersInit {
        const token = localStorage.getItem("auth_token");
        if (token) {
            return { Authorization: `Bearer ${token}` };
        }
        return {};
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const url = `${API_BASE}${endpoint}`;
        const headers = {
            "Content-Type": "application/json",
            ...this.getAuthHeader(),
            ...options.headers,
        };

        let response = await fetch(url, { ...options, headers });

        // Handle token expiration (401) by attempting refresh
        if (response.status === 401 && !endpoint.includes("/auth/refresh") && localStorage.getItem("refresh_token")) {
            try {
                const rt = localStorage.getItem("refresh_token");
                const refreshResponse = await fetch(`${API_BASE}/auth/refresh`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ refreshToken: rt }),
                });

                if (refreshResponse.ok) {
                    const data = await refreshResponse.json();
                    localStorage.setItem("auth_token", data.token);
                    localStorage.setItem("refresh_token", data.refreshToken);

                    // Retry original request with new token
                    const retryHeaders = {
                        ...headers,
                        Authorization: `Bearer ${data.token}`,
                    };
                    response = await fetch(url, { ...options, headers: retryHeaders });
                } else {
                    // Refresh failed, clear tokens
                    localStorage.removeItem("auth_token");
                    localStorage.removeItem("refresh_token");
                }
            } catch (error) {
                console.error("Token refresh failed:", error);
            }
        }

        if (!response.ok) {
            const errorBody = await response.json().catch(() => ({ message: "An error occurred" }));
            const error = new Error(errorBody.message || `HTTP ${response.status}`);
            (error as any).code = errorBody.code;
            (error as any).body = errorBody;
            throw error;
        }

        return response.json();
    }

    // Auth endpoints
    async register(data: { email: string; username: string; password: string; name?: string }) {
        return this.request<{
            user?: any;
            token?: string;
            refreshToken?: string;
            success?: boolean;
            message?: string;
            requiresVerification?: boolean;
        }>("/auth/register", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    async login(data: { email: string; password: string }) {
        return this.request<{ user: any; token: string; refreshToken?: string }>("/auth/login", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    async getCurrentUser() {
        return this.request<{ user: any }>("/auth/me");
    }

    // Resume endpoints
    async getResumes() {
        return this.request<{ resumes: any[] }>("/resumes");
    }

    async getResume(id: string) {
        return this.request<{ resume: any }>(`/resumes/${id}`);
    }

    async createResume(data: any) {
        return this.request<{ resume: any }>("/resumes", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    async updateResume(id: string, data: any) {
        return this.request<{ resume: any }>(`/resumes/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }

    async deleteResume(id: string) {
        return this.request<{ message: string }>(`/resumes/${id}`, {
            method: "DELETE",
        });
    }

    async duplicateResume(id: string) {
        return this.request<{ resume: any }>(`/resumes/${id}/duplicate`, {
            method: "POST",
        });
    }

    async setPublicResume(id: string) {
        return this.request<{ message: string; resume: any; isPublic: boolean }>(`/resumes/${id}/set-public`, {
            method: "POST",
        });
    }

    async unsetPublicResume() {
        return this.request<{ message: string }>("/resumes/unset-all-public", {
            method: "POST",
        });
    }

    // Portfolio endpoints
    async getPortfolio(userId: string) {
        return this.request<{ portfolio: any }>(`/portfolios/user/${userId}`);
    }

    async savePortfolio(data: any) {
        return this.request<{ portfolio: any }>("/portfolios", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    // Template endpoints
    async getTemplates(activeOnly = true) {
        const query = activeOnly ? "?activeOnly=true" : "";
        return this.request<{ templates: any[] }>(`/templates${query}`);
    }

    async createTemplate(data: any) {
        return this.request<{ template: any }>("/templates", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    async updateTemplate(id: string, data: any) {
        return this.request<{ template: any }>(`/templates/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }

    async toggleTemplate(id: string) {
        return this.request<{ template: any }>(`/templates/${id}/toggle`, {
            method: "POST",
        });
    }

    // Admin endpoints
    async getAnalytics() {
        return this.request<{ analytics: any[] }>("/admin/analytics");
    }

    async getSupportMessages() {
        return this.request<{ messages: any[] }>("/admin/support");
    }

    async getActivityLogs() {
        return this.request<{ logs: any[] }>("/admin/activity");
    }

    // Support Form
    async sendSupportMessage(data: { subject: string; email: string; message: string; userId?: string }) {
        return this.request<{ id: string; subject: string; email: string; message: string; status: string; createdAt: string }>("/support", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    // Contact form
    async sendContactMessage(data: { name: string; email: string; message: string }) {
        return this.request<{ message: string }>("/contact", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    // Secret link for private sharing
    async generateSecretLink(resumeId: string) {
        return this.request<{ secretToken: string; secretLink: string; fullUrl: string }>(`/resumes/${resumeId}/generate-secret-link`, {
            method: "POST",
        });
    }

    // Access portfolio via secret link
    async getSecretPortfolio(token: string) {
        return this.request<{ resume: any; owner: { username: string; name?: string } | null }>(`/secret-portfolio/${token}`);
    }

    // Search public portfolios
    async searchPortfolios(query: string) {
        return this.request<{ results: any[]; total: number; query: string }>(`/search?q=${encodeURIComponent(query)}`);
    }
}

export const api = new APIClient();
