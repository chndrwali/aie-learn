import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";

export const {
  signIn,
  signUp,
  signOut,
  useSession,
  changePassword,
  updateUser,
  deleteUser,
  resetPassword,
  requestPasswordReset,
  admin,
} = createAuthClient({
  plugins: [adminClient()],
});
