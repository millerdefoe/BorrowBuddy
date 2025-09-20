import Navbar from "../../components/Navbar";
import { Slider } from "@/components/ui/slider";
import Filter from "./Filter";
import Searchbar from "./Searchbar";
import Sort from "./Sort";

export default function Home() {
  return (
    <div className="grid gap-2 p-4">
      <Navbar></Navbar>
      <Filter></Filter>
      <Searchbar></Searchbar>
      <Sort></Sort>
    </div>
  );
}
