import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/mongodb";
import Book from "../../../../models/Books";
import { notifyClients } from "../../../../lib/events";

export async function GET() {
  try {
    await connectDB();
    const books = await Book.find()
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ success: true, books });
  } catch (err) {
    console.log(err);
    return NextResponse.json({ success: false });
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const book = await Book.create(body);
    notifyClients({});
    return NextResponse.json({ success: true, book });
  } catch (err) {
    console.log(err);
    return NextResponse.json({ success: false });
  }
}

export async function DELETE(req) {
  try {
    await connectDB();
    const { id } = await req.json();
    await Book.findByIdAndDelete(id);
    notifyClients({});
    return NextResponse.json({ success: true });
  } catch (err) {
    console.log(err);
    return NextResponse.json({ success: false });
  }
}

export async function PUT(req) {
  try {
    await connectDB();

    const {
      id,
      toggleActive,
      toggleStock,
      ...data
    } = await req.json();

    if (toggleActive !== undefined) {
      await Book.findByIdAndUpdate(id, {
        isActive: toggleActive,
      });
    }
    else if (toggleStock !== undefined) {
      await Book.findByIdAndUpdate(id, {
        inStock: toggleStock,
      });
    }
    else {
      await Book.findByIdAndUpdate(id, data);
    }
    notifyClients({});
    return NextResponse.json({ success: true });

  } catch (err) {
    console.log(err);
    return NextResponse.json({ success: false });
  }
}