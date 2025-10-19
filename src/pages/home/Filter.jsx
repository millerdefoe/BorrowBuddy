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
  selectedCategories = [],
  setSelectedCategories,
  selectedConditions = [],
  setSelectedConditions,
  priceRange = [0, 100],
  setPriceRange,
}) {
  return (
    <div className="grid w-full max-w-[300px] gap-4 self-center rounded-md border-1 border-neutral-200 p-4 text-neutral-700 shadow-sm lg:self-start [&_button]:cursor-pointer">
      <p className="font-semibold">Keywords</p>
      {/*<div className="grid gap-2">
        <div className="flex items-start gap-2">
          <Checkbox id="availabilty" />
          <div className="grid gap-2">
            <Label htmlFor="availability">Availability</Label>
            <p className="text-xs text-gray-400">See items available now</p>
          </div>
        </div>
      </div>*/}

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
      <div className="flex items-center justify-between">
        <p className="font-semibold">Price Range</p>
        <p className="text-sm text-gray-600">
          ${priceRange[0]} - ${priceRange[1]}
        </p>
      </div>

      <Slider
        className="cursor-pointer"
        min={0}
        max={500}
        step={1}
        value={priceRange}
        onValueChange={(v) => setPriceRange(v)}
      />

      {/*<div className="grid gap-2">
        <div className="flex items-start gap-2">
          <Checkbox id="rating" />
          <div className="grid gap-2">
            <Label htmlFor="rating">Owner Rating</Label>
            <p className="text-xs text-gray-400">
              Show only items from highly rated lenders
            </p>
          </div>
        </div>
      </div>*/}

      <p className="font-semibold">Categories</p>

      {[
        "Electronics",
        "Books",
        "Tools",
        "Home",
        "Toys",
        "Sports",
        "Clothing",
      ].map((cat) => (
        <div key={cat} className="grid gap-2">
          <div className="flex items-center gap-2">
            <Checkbox
              id={cat.toLowerCase()}
              checked={selectedCategories.includes(cat)}
              onCheckedChange={(checked) => {
                setSelectedCategories((prev) =>
                  checked ? [...prev, cat] : prev.filter((c) => c !== cat),
                );
              }}
            />
            <Label htmlFor={cat.toLowerCase()}>{cat}</Label>
          </div>
        </div>
      ))}
      <p className="font-semibold">Item Condition</p>

      {["New", "Good", "Used"].map((cond) => (
        <div key={cond} className="grid gap-2">
          <div className="flex items-center gap-2">
            <Checkbox
              id={cond.toLowerCase()}
              checked={selectedConditions.includes(cond)}
              onCheckedChange={(checked) => {
                setSelectedConditions((prev) =>
                  checked ? [...prev, cond] : prev.filter((c) => c !== cond),
                );
              }}
            />
            <Label htmlFor={cond.toLowerCase()}>{cond}</Label>
          </div>
        </div>
      ))}
    </div>
  );
}
