import { connectToDB } from "@/lib/db";
import clientPromise from "@/lib/mongodb";
import User from "@/models/User";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import google from "next-auth/providers/google";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: MongoDBAdapter(clientPromise),
  session: { strategy: "jwt" },
  providers: [
    google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      // Google verifies emails, so linking to an existing credentials account is safe.
      allowDangerousEmailAccountLinking: true,
    }),
    Credentials({
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = String(credentials.email).trim().toLowerCase();

        await connectToDB();
        const user = await User.findOne({ email }).select("+password");
        if (!user || !user.password) return null;

        const passwordsMatch = await bcrypt.compare(
          credentials.password as string,
          user.password,
        );
        if (!passwordsMatch) return null;

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  events: {
    // Google users are created by the adapter (no Mongoose defaults), so set them here.
    async createUser({ user }) {
      await connectToDB();
      await User.updateOne(
        { _id: user.id },
        { $set: { role: "Driver", experienceTier: "Novice" } },
      );
    },
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role;
      }

      // Fallback for users whose role isn't on the token (e.g. Google sign-in).
      if (!token.role && token.id) {
        await connectToDB();
        const dbUser = await User.findById(token.id)
          .select("role")
          .lean<{ role?: string } | null>();
        token.role = dbUser?.role ?? "Driver";
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
});
