export const TokenManager = {
  token: null as string | null,

  setToken(token: string | null) {
    this.token = token;
  },

  getToken() {
    return this.token;
  },
};
