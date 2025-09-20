import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";

export default function Filter() {
  return (
    <div className="grid w-full max-w-[370px] gap-4 self-center rounded-md border-1 border-neutral-200 p-4 text-neutral-700 shadow-sm lg:self-start [&_button]:cursor-pointer">
      <p className="font-semibold">Keywords</p>
      <div className="grid gap-2">
        <div className="flex items-start gap-2">
          <Checkbox id="availabilty" />
          <div className="grid gap-2">
            <Label htmlFor="availability">Availability</Label>
            <p className="text-xs text-gray-400">See items available now</p>
          </div>
        </div>
      </div>

      <div className="grid gap-2">
        <div className="flex items-start gap-2">
          <Checkbox id="location" />
          <div className="grid gap-2">
            <Label htmlFor="location">Location</Label>
            <p className="text-xs text-gray-400">
              Find items available within 5-20 km of you
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-2">
        <div className="flex items-start gap-2">
          <Checkbox id="rating" />
          <div className="grid gap-2">
            <Label htmlFor="rating">Owner Rating</Label>
            <p className="text-xs text-gray-400">
              Show only items from highly rated lenders
            </p>
          </div>
        </div>
      </div>

      <div className="flex">
        <p>Price</p>
        <p className="ml-auto">$0-100</p>
      </div>
      <Slider className={"cursor-pointer"}></Slider>

      <p className="font-semibold">Categories</p>
      <div className="grid gap-2">
        <div className="flex items-center gap-2">
          <Checkbox id="camping" />
          <Label htmlFor="camping">Camping</Label>
        </div>
      </div>

      <div className="grid gap-2">
        <div className="flex items-center gap-2">
          <Checkbox id="kitchen" />
          <Label htmlFor="kitchen">Kitchen</Label>
        </div>
      </div>

      <div className="grid gap-2">
        <div className="flex items-center gap-2">
          <Checkbox id="skiing" />
          <Label htmlFor="skiing">Skiing</Label>
        </div>
      </div>

      <p className="font-semibold">Item Condition</p>
      <div className="grid gap-2">
        <div className="flex items-center gap-2">
          <Checkbox id="new" />
          <Label htmlFor="new">New</Label>
        </div>
      </div>

      <div className="grid gap-2">
        <div className="flex items-center gap-2">
          <Checkbox id="like-new" />
          <Label htmlFor="like-new">Like New</Label>
        </div>
      </div>

      <div className="grid gap-2">
        <div className="flex items-center gap-2">
          <Checkbox id="used" />
          <Label htmlFor="used">Used</Label>
        </div>
      </div>
    </div>
  );
}
