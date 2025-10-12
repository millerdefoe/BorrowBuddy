import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
//import { captureAndSaveUserGeo, clearUserGeo } from "@/src/firebase/db";
//import { getAuth } from "firebase/auth";

export default function Filter({
  locChecked,
  radiusKm,
  setRadiusKm,
  onLocationToggle,
}) {
  return (
    <div className="grid w-full max-w-[300px] gap-4 self-center rounded-md border-1 border-neutral-200 p-4 text-neutral-700 shadow-sm lg:self-start [&_button]:cursor-pointer">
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
          <Checkbox
            id="location"
            checked={locChecked}
            onCheckedChange={(checked) => onLocationToggle?.(!!checked)}
          />
          <div className="grid gap-2">
            <Label htmlFor="location">Location</Label>
            <p className="text-xs text-gray-400">
              Find items within {radiusKm} km of you
            </p>
          </div>
        </div>
      </div>

      <div className="flex">
        <p>Radius</p>
        <p className="ml-auto">{radiusKm} km</p>
      </div>
      <Slider
        className="cursor-pointer"
        min={1}
        max={20}
        step={1}
        value={[radiusKm]}
        onValueChange={([v]) => setRadiusKm(v)}
        disabled={!locChecked}
      />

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
