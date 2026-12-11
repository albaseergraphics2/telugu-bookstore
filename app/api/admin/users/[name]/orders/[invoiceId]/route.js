
import { NextResponse } from "next/server";
import { connectDB } from "../../../../../../../lib/mongodb";
import Order from "../../../../../../../models/Orders";

export async function GET(req, { params }) {
    try {
        await connectDB();

        const { invoiceId } = await params;
        const invoiceNumber = Number(invoiceId);

        if (!Number.isFinite(invoiceNumber)) {
            return NextResponse.json(
                { success: false, message: "Invalid invoice number" },
                { status: 400 }
            );
        }

        const order = await Order.findOne({
            invoiceId: invoiceNumber,
        })
            .populate("items.bookId")
            .lean();

        if (!order) {
            return NextResponse.json(
                { success: false, message: "Invoice not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            order,
        });
    } catch (error) {
        console.error("FETCH INVOICE ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Failed to fetch invoice",
            },
            { status: 500 }
        );
    }
}