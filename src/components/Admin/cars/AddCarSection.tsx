"use client";
import AddCarForm from "@/components/Admin/cars/AddCarForm";
import { Plus, X } from "lucide-react";
import { useState } from "react";

export default function AddCarSection() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] cursor-pointer ${
            isOpen
              ? "bg-muted text-foreground border border-border hover:bg-muted/70"
              : "bg-primary text-primary-foreground hover:opacity-90"
          }`}
        >
          <span
            className={`inline-flex transition-transform duration-400 ease-[cubic-bezier(0.25,1,0.5,1)] ${
              isOpen ? "rotate-90" : "rotate-0"
            }`}
          >
            {isOpen ? <X className="size-4" /> : <Plus className="size-4" />}
          </span>
          <span>{isOpen ? "Close Form" : "Add New Car"}</span>
        </button>
      </div>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-550 ease-[cubic-bezier(0.25,1,0.5,1)] ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div
            className={`pt-1 pb-2 transition-opacity duration-400 ease-[cubic-bezier(0.25,1,0.5,1)] ${
              isOpen ? "opacity-100 delay-75" : "opacity-0 delay-0"
            }`}
          >
            <AddCarForm onSuccess={() => setIsOpen(false)} />
          </div>
        </div>
      </div>
    </div>
  );
}
