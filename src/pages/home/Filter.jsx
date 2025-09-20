import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export default function Filter() {
  return (
    <div className="rounded-md border-2 border-gray-50">
      <p className="">Keywords</p>
      <div className="grid">
        <Checkbox id="availabilty" />
        <Label htmlFor="availability">Availability</Label>
      </div>
    </div>
  );
}
