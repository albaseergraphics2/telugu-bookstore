import HeroCarousel from "@/components/home/HeroCarousel";
import Categories from "@/components/books/Categories";
import PopularBooks from "@/components/books/PopularBooks";

export default function Home() {
  return (
    <main className="mainbody1">
      <HeroCarousel />
      <Categories />
      <PopularBooks />
    </main>
  );
}