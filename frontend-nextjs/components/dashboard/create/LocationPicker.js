import { MapPin, Search, Sliders, X, Loader2 } from "lucide-react";
import dynamic from "next/dynamic";
import { SectionLabel } from "./ui";

const LeafletFormMap = dynamic(() => import("../../FormMap.js"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-slate-100 rounded-2xl">
      <Loader2 className="animate-spin text-indigo-400" size={24} />
    </div>
  ),
});

export const LocationPicker = ({
  addressInput,
  onAddressChange,
  onAddressFocus,
  onAddressClear,
  suggestions,
  showSuggestions,
  onSelectSuggestion,
  coordinates,
  location,
  latInput,
  lngInput,
  coordErrors,
  onMapClick,
  onMarkerDragEnd,
  onManualCoordChange,
  onManualCoordBlur,
}) => (
  <div className="bg-white rounded-3xl border border-slate-100 shadow-sm shadow-slate-100 overflow-visible">
    <div className="p-5 pb-4 border-b border-slate-50">
      <SectionLabel icon={MapPin} label="Lokasi Kejadian" />
    </div>

    <div className="p-4 flex flex-col gap-3">
      {/* Address search */}
      <div className="relative">
        <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-50 transition-all">
          <Search size={14} className="text-slate-400 shrink-0" />
          <input
            type="text"
            value={addressInput}
            onChange={(e) => onAddressChange(e.target.value)}
            onFocus={onAddressFocus}
            placeholder="Cari nama jalan atau wilayah..."
            className="w-full bg-transparent outline-none text-xs font-semibold text-slate-700 placeholder:text-slate-400"
          />
          {addressInput && (
            <button
              type="button"
              onClick={onAddressClear}
              className="text-slate-300 hover:text-slate-500 transition-colors"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-100 rounded-2xl shadow-xl z-[9999] max-h-[180px] overflow-y-auto">
            {suggestions.map((item, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onSelectSuggestion(item)}
                className="w-full text-left px-4 py-2.5 text-[11px] font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 border-b border-slate-50 last:border-none transition-colors flex gap-2 items-start"
              >
                <MapPin size={11} className="text-slate-400 mt-0.5 shrink-0" />
                <span className="truncate">{item.display_name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Map */}
      <div className="h-[200px] w-full rounded-2xl overflow-hidden border border-slate-100">
        <LeafletFormMap
          coordinates={coordinates}
          onMapClick={onMapClick}
          onMarkerDragEnd={onMarkerDragEnd}
        />
      </div>

      {/* Selected location display */}
      <div className="flex items-start gap-2.5 p-3 bg-indigo-50 border border-indigo-100 rounded-2xl">
        <MapPin size={14} className="text-indigo-500 mt-0.5 shrink-0" />
        <p className="text-[11px] font-semibold text-indigo-800 leading-snug">
          {location || "Klik peta atau gunakan pencarian di atas..."}
        </p>
      </div>

      {/* Manual coordinates */}
      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
        {[
          {
            type: "lat",
            label: "Latitude",
            placeholder: "-6.200000",
            val: latInput,
            err: coordErrors.lat,
          },
          {
            type: "lng",
            label: "Longitude",
            placeholder: "106.816666",
            val: lngInput,
            err: coordErrors.lng,
          },
        ].map(({ type, label, placeholder, val, err }) => (
          <div key={type} className="space-y-1">
            <label className="flex items-center gap-1 text-[9px] font-black text-slate-400 uppercase tracking-wider">
              <Sliders size={9} /> {label}
            </label>
            <input
              type="text"
              value={val}
              onChange={(e) => onManualCoordChange(type, e.target.value)}
              onBlur={onManualCoordBlur}
              placeholder={placeholder}
              className={`w-full p-2 bg-slate-50 border rounded-xl text-[11px] font-mono font-bold text-slate-700 outline-none transition-all ${
                err
                  ? "border-red-300 focus:ring-2 ring-red-100"
                  : "border-slate-200 focus:border-indigo-400 focus:ring-2 ring-indigo-50"
              }`}
            />
            {err && <p className="text-[9px] font-semibold text-red-500">{err}</p>}
          </div>
        ))}
      </div>
    </div>
  </div>
);