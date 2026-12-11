import { NextResponse } from "next/server";
import { connectDB } from "../../../../../lib/mongodb";
import Order from "../../../../../models/Orders";
import Book from "../../../../../models/Books";
import User from "../../../../../models/User";

export async function GET() {
    try {
        await connectDB();

        const orders = await Order.find({
            orderSource: "online",
        })
            .populate("items.bookId")
            .sort({ createdAt: -1 });

        return NextResponse.json({
            success: true,
            orders,
        });
    } catch (error) {
        console.error("GET ONLINE ORDERS ERROR:", error);
        return NextResponse.json({
            success: false,
            message: "Failed to fetch online orders.",
            error: error.message,
        }, { status: 500 }
        );
    }
}

export async function POST(req) {
    try {
        await connectDB();
        const body = await req.json();

        const {
            customer,
            items,
            deliveryType,
            deliveryCharge,
            status,
            paymentMethod,
            paymentStatus,
            utrNumber,
            paidAmount: requestedPaidAmount,
        } = body;

        if (!customer) {
            return NextResponse.json({
                success: false,
                message: "Customer details are required.",
            }, { status: 400 }
            );
        }

        const name = String(customer.name || "").trim();
        const phone = String(customer.phone || "").trim();
        const email = String(customer.email || "").trim();

        if (!name) {
            return NextResponse.json({
                success: false,
                message: "Customer name is required.",
            }, { status: 400 }
            );
        }

        if (!/^[0-9]{10}$/.test(phone)) {
            return NextResponse.json({
                success: false,
                message: "Please enter a valid 10-digit phone number.",
            }, { status: 400 }
            );
        }

        if (!Array.isArray(items) || items.length === 0) {
            return NextResponse.json({
                success: false,
                message: "Please add at least one book.",
            }, { status: 400 }
            );
        }

        const address = {
            full: String(customer.address?.full || "").trim(),
            pincode: String(customer.address?.pincode || "").trim(),
            area: String(customer.address?.area || "").trim(),
            district: String(customer.address?.district || "").trim(),
            state: String(customer.address?.state || "").trim(),
        };

        const orderItems = [];
        let subtotal = 0;

        for (const item of items) {
            if (!item.bookId) {
                return NextResponse.json({
                    success: false,
                    message: "Invalid book.",
                }, { status: 400 }
                );
            }

            const qty = Number(item.qty);

            if (!Number.isInteger(qty) || qty < 1) {
                return NextResponse.json({
                    success: false,
                    message: "Invalid book quantity.",
                }, { status: 400 }
                );
            }

            const book = await Book.findById(item.bookId);

            if (!book) {
                return NextResponse.json({
                    success: false,
                    message: "Book not found.",
                }, { status: 404 }
                );
            }

            if (book.isActive === false) {
                return NextResponse.json({
                    success: false,
                    message: `${book.title} is inactive.`,
                }, { status: 400 }
                );
            }

            if (book.inStock === false) {
                return NextResponse.json({
                    success: false,
                    message: `${book.title} is out of stock.`,
                }, { status: 400 }
                );
            }

            const sellingPrice = Number(item.sellingPrice) || Number(book.price) || 0;
            const discount = Number(item.discount) || 0;
            subtotal += sellingPrice * qty;
            orderItems.push({
                bookId: book._id,
                qty,
                sellingPrice,
                discount,
            });
        }

        const finalDeliveryCharge = Number(deliveryCharge) || 0;
        const finalTotalAmount = subtotal + finalDeliveryCharge;
        const finalPaymentMethod = String(paymentMethod || "Cash").trim();
        let finalPaidAmount = 0;
        let finalDueAmount = finalTotalAmount;
        let finalPaymentStatus = "Pending";

        if (finalPaymentMethod === "Credit") {
            finalPaidAmount = 0;
            finalDueAmount = finalTotalAmount;
            finalPaymentStatus = "Pending";
        } else if (finalPaymentMethod === "COD") {
            finalPaidAmount = 0;
            finalDueAmount = finalTotalAmount;
            finalPaymentStatus = "Pending";
        } else {
            if (paymentStatus === "Partial") {
                finalPaidAmount =
                    Number(requestedPaidAmount) || 0;

                if (finalPaidAmount < 0) {
                    return NextResponse.json({
                        success: false,
                        message: "Paid amount cannot be negative.",
                    }, { status: 400 }
                    );
                }

                if (finalPaidAmount > finalTotalAmount) {
                    return NextResponse.json({
                        success: false,
                        message: "Paid amount cannot be greater than total amount.",
                    }, { status: 400 }
                    );
                }

                finalDueAmount = finalTotalAmount - finalPaidAmount;

                if (finalDueAmount === 0) {
                    finalPaymentStatus = "Paid";
                } else {
                    finalPaymentStatus = "Partial";
                }
            } else {
                finalPaidAmount = finalTotalAmount;
                finalDueAmount = 0;
                finalPaymentStatus = "Paid";
            }
        }

        let user = null;

        if (customer._id) {
            user = await User.findById(customer._id);
        }

        if (!user) {
            user = await User.findOne({ phone });
        }

        if (!user && email) {
            user = await User.findOne({ email });
        }

        if (user) {
            user.name = name;
            user.phone = phone;

            if (email) {
                user.email = email;
            }

            user.address = address;
            await user.save();
        } else {
            const username = `online_${phone}_${Date.now()}`;
            user = await User.create({
                name,
                username,
                email: email || `${username}@online.local`,
                phone,
                password: "",
                address,
                role: "user",
            });
        }

        let invoiceId = 1001;

        const lastOrder = await Order.findOne({
            invoiceId: {
                $exists: true,
                $ne: null,
            },
        })
            .sort({ invoiceId: -1 })
            .select("invoiceId");

        if (lastOrder?.invoiceId) {
            invoiceId = Math.max(
                1001,
                Number(lastOrder.invoiceId) + 1
            );
        }

        const cleanUtrNumber =
            finalPaymentMethod === "Cash" ||
                finalPaymentMethod === "COD" ||
                finalPaymentMethod === "Credit"
                ? ""
                : String(utrNumber || "").trim();

        const initialPaymentHistory =
            finalPaidAmount > 0
                ? [
                    {
                        amount: finalPaidAmount,
                        paymentMethod: finalPaymentMethod,
                        utrNumber: cleanUtrNumber,
                        paidAt: new Date(),
                    },
                ]
                : [];

        const order = await Order.create({
            userId: user._id.toString(),
            name: user.name,
            phone: user.phone,
            address: user.address,
            items: orderItems,
            totalAmount: finalTotalAmount,
            deliveryType: deliveryType || "Delivery",
            deliveryCharge: finalDeliveryCharge,
            status: status || "pending",
            invoiceId,
            paymentMethod: finalPaymentMethod,
            paymentStatus: finalPaymentStatus,
            utrNumber: cleanUtrNumber,
            paidAmount: finalPaidAmount,
            dueAmount: finalDueAmount,
            paymentHistory: initialPaymentHistory,
            orderSource: "online",
            orderCreatedBy: "customer",
        });

        const populatedOrder = await Order.findById(
            order._id
        ).populate("items.bookId");

        return NextResponse.json({
                success: true,
                message: "Online order created successfully.",
                user: {
                    _id: user._id,
                    name: user.name,
                    phone: user.phone,
                    email: user.email,
                },
                order: populatedOrder,
            },{ status: 201 }
        );
    } catch (error) {
        console.error("CREATE ONLINE ORDER ERROR:", error);
        return NextResponse.json({
                success: false,
                message:error.message ||"Failed to create online order.",
            },{ status: 500 }
        );
    }
}

export async function PUT(req) {
    try {
        await connectDB();
        const body = await req.json();
        const {
            id,
            status,
            deliveryType,
            deliveryCharge,
            paymentStatus,
        } = body;

        if (!id) {
            return NextResponse.json({
                    success: false,
                    message: "Order ID is required.",
                },{ status: 400 }
            );
        }

        const order = await Order.findOne({
            _id: id,
            orderSource: "online",
        });

        if (!order) {
            return NextResponse.json({
                    success: false,
                    message: "Online order not found.",
                },{ status: 404 }
            );
        }

        if (paymentStatus !== undefined) {
            order.paymentStatus = paymentStatus;

            if (
                order.paymentMethod === "bank" &&
                paymentStatus === "Paid"
            ) {
                order.paidAmount = Number(order.totalAmount || 0);
                order.dueAmount = 0;
            }
        }

        if (status !== undefined) {
            order.status = status;
        }

        if (deliveryType !== undefined) {
            order.deliveryType = deliveryType;
        }

        if (deliveryCharge !== undefined) {
            const newDeliveryCharge = Number(deliveryCharge) || 0;
            const oldDeliveryCharge = Number(order.deliveryCharge) || 0;
            const oldTotalAmount = Number(order.totalAmount) || 0;
            const subtotal = oldTotalAmount - oldDeliveryCharge;
            const newTotalAmount = subtotal + newDeliveryCharge;
            const paidAmount = Number(order.paidAmount) || 0;
            order.deliveryCharge = newDeliveryCharge;
            order.totalAmount = newTotalAmount;
            order.dueAmount = Math.max(0,newTotalAmount - paidAmount);

            if (order.dueAmount === 0) {
                order.paymentStatus = "Paid";
            } else if (paidAmount > 0) {
                order.paymentStatus = "Partial";
            } else {
                order.paymentStatus = "Pending";
            }
        }
        await order.save();
        const populatedOrder = await Order.findById(
            order._id
        ).populate("items.bookId");

        return NextResponse.json({
            success: true,
            message: "Online order updated successfully.",
            order: populatedOrder,
        });
    } catch (error) {
        console.error("UPDATE ONLINE ORDER ERROR:", error);
        return NextResponse.json({
                success: false,
                message: error.message ||"Failed to update online order.",
            },{ status: 500 }
        );
    }
}