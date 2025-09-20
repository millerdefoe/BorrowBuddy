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
      <Filter></Filter>
      <Searchbar></Searchbar>
      <Sort></Sort>
      <DisplayCard image="/img1.png" title="Blender"></DisplayCard>
      <DisplayCard image="/img2.png" title="Lawn Mower"></DisplayCard>
      <DisplayCard image="/img3.png" title="Vacuum Cleaner"></DisplayCard>
      <DisplayCard image="/img4.png" title="Tent"></DisplayCard>
      <DisplayCard image="/img5.png" title="Ski Boards"></DisplayCard>
    </div>
  );
}
