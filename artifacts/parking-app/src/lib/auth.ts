export type User = {
  userId: string;
  userName: string;
  email: string;
};

export function login(email: string): User {
  const user = {
    userId: "user-1",
    userName: email.split("@")[0] || "Demo User",
    email
  };
  localStorage.setItem("parkease_auth", JSON.stringify(user));
  return user;
}

export function logout() {
  localStorage.removeItem("parkease_auth");
}

export function getUser(): User | null {
  const data = localStorage.getItem("parkease_auth");
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch (e) {
    return null;
  }
}
