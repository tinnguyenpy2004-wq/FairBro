import { User } from "src/domain/models/User";

export async function loginApi(
  account: string,
  password: string
): Promise<User> {
  // fake delay
  await new Promise((r) => setTimeout(r, 800));

  if (account === "admin" && password === "123456") {
    return {
      id: "1",
      name: "Admin",
      email: "admin@fairbro.app",
    };
  }

  throw new Error("Invalid credentials");
}
