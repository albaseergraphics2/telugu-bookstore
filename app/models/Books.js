import mongoose from "mongoose";

const BookSchema = new mongoose.Schema({
  slug: String,
  title: String,
  teluguTitle: String,
  author: String,
  teluguAuthor: String,
  price: String,
  pages: Number,
  binding: String,
  size: String,
  language: String,
  paper: String,
  publisher: String,
  weight: String,
  category: String,
  teluguCategory: String,
  tag: String,
  img: String,
  images: [String],
  desc: String,
  teluguDesc: String,
  maxQuantity: {
    type: Number,
    default: 5,
    min: 1
  },
  isActive: {
    type: Boolean,
    default: true
  },
  inStock: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

export default mongoose.models.Book || mongoose.model("Book", BookSchema);