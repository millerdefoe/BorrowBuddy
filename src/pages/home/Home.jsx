import Navbar from "../../components/Navbar";
import { Slider } from "@/components/ui/slider";
import Filter from "./Filter";

export default function Home() {
  return (
    <div className="p-4">
      <Navbar></Navbar>
      <Filter></Filter>
    </div>
  );
}
