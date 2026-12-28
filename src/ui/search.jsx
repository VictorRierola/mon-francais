import React from "react";
import { Search } from "./icons.jsx";
export function SearchBox({ value, onChange, label }) {
  return <div className="relative max-w-[34rem]"><Search size={20} aria-hidden="true" className="soft" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }} /><input type="search" className="field" style={{ paddingLeft: "2.8rem" }} aria-label={label} placeholder={label} value={value} onChange={(e) => onChange(e.target.value)} /></div>;
}
