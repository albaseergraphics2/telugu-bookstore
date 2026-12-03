
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/User";

const JWT_SECRET = process.env.JWT_SECRET;

export async function GET() {
  try {
    if (!JWT_SECRET) {
      return NextResponse.json(
        { success: false, message: "JWT_SECRET missing" },
        { status: 500 }
      );
    }

    await connectDB();

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Not authenticated" },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await User.findById(decoded.id)
      .select("-password")
      .lean();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        ...user,
        _id: user._id.toString(),
      },
    });

  } catch (error) {
    const message =
      error.name === "TokenExpiredError"
        ? "Session expired"
        : "Invalid authentication";

    return NextResponse.json(
      { success: false, message },
      { status: 401 }
    );
  }
}
