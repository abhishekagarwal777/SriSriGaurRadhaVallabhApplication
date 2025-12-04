import { users } from "@/lib/user";
import bcrypt from "bcryptjs";
import { createToken } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { userId, password } = await request.json();
  const user = users.find((u) => u.username === userId);

  // const passwordHash = bcrypt.hash(password)
  // const hashed = await bcrypt.hash(password, 10);

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
  }

  const token = createToken(user);

  const res = NextResponse.json({ message: 'Login successful' });
  res.cookies.set('session_token', token, {
    httpOnly: true,
    path: '/',
    maxAge: 3600,
  });

  return res;
}
