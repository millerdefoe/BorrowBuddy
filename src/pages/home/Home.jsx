import Navbar from "../../components/Navbar";
import { Slider } from "@/components/ui/slider";
import Filter from "./Filter";
import Searchbar from "./Searchbar";
import Sort from "./Sort";
import DisplayCard from "./DisplayCard";

export default function Home() {
  return (
    <div className="grid gap-6 p-4">
      <Navbar></Navbar>
      <div className="flex flex-col lg:flex-row">
        <Filter></Filter>
        <div className="mt-6 flex w-full flex-col gap-6 lg:mt-0 lg:ml-12">
          <div className="flex flex-col gap-4">
            <Searchbar></Searchbar>
            <Sort></Sort>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,_minmax(250px,_1fr))] place-items-center gap-4">
            <DisplayCard
              desc="A versatile blender perfect for smoothies, soups, and sauces. Quick, easy, and efficient."
              image="/img1.png"
              title="Blender"
            ></DisplayCard>
            <DisplayCard
              image="/img2.png"
              title="Lawn Mower"
              desc="Reliable lawn mower for maintaining a neat and healthy lawn with minimal effort."
            ></DisplayCard>
            <DisplayCard
              image="/img3.png"
              title="Vacuum Cleaner"
              desc="High-suction vacuum cleaner to keep your floors and carpets spotless and dust-free."
            ></DisplayCard>
            <DisplayCard
              image="/img4.png"
              title="Tent"
              desc="Durable and spacious tent ideal for camping trips, festivals, and outdoor adventures."
            ></DisplayCard>
            <DisplayCard
              image="/img5.png"
              title="Ski Boards"
              desc="Lightweight and responsive ski boards designed for both beginners and seasoned skiers."
            ></DisplayCard>
          </div>
        </div>
      </div>
    </div>
  );
}
