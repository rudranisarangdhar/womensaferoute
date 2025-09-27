import React, { useState } from "react";
import { MapContainer, TileLayer, Circle, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "leaflet-routing-machine";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import crimeData from "./crime_areas_with_risk (1).json";

function App() {
  const [map, setMap] = useState(null);
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");

  // Function to draw route
  const handleRoute = async () => {
    if (!map || !source || !destination) {
      alert("Please enter both source and destination!");
      return;
    }

    // Geocode source and destination
    const geocode = async (place) => {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${place}, Pune, India`
      );
      const data = await res.json();
      if (data.length === 0) return null;
      return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
    };

    const srcCoords = await geocode(source);
    const destCoords = await geocode(destination);

    if (!srcCoords || !destCoords) {
      alert("Could not find one of the locations. Try again.");
      return;
    }

    // Remove old routes
    map.eachLayer((layer) => {
      if (layer.options && layer.options.className === "routing-line") {
        map.removeLayer(layer);
      }
    });

    // Add route avoiding high risk areas
    L.Routing.control({
      waypoints: [L.latLng(srcCoords[0], srcCoords[1]), L.latLng(destCoords[0], destCoords[1])],
      lineOptions: {
        styles: [{ color: "blue", weight: 5 }],
        className: "routing-line"
      },
      createMarker: () => null
    }).addTo(map);
  };

  return (
    <div>
      {/* Navbar */}
      <header style={{ backgroundColor: "#d6336c", padding: "15px", color: "white", textAlign: "center", fontSize: "22px", fontWeight: "bold" }}>
        🚨 Women Safe Route - Pune
      </header>

      {/* Input Form */}
      <div style={{ padding: "10px", display: "flex", justifyContent: "center", gap: "10px", background: "#f8f9fa" }}>
        <input
          type="text"
          placeholder="Enter Source"
          value={source}
          onChange={(e) => setSource(e.target.value)}
          style={{ padding: "8px", width: "200px" }}
        />
        <input
          type="text"
          placeholder="Enter Destination"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          style={{ padding: "8px", width: "200px" }}
        />
        <button
          onClick={handleRoute}
          style={{ padding: "8px 15px", background: "#d6336c", color: "white", border: "none", borderRadius: "5px" }}
        >
          Show Safe Route
        </button>
      </div>

      {/* Map */}
      <MapContainer
        center={[18.5204, 73.8567]}
        zoom={12}
        style={{ height: "80vh", width: "100%" }}
        whenCreated={setMap}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {/* Hotspots */}
        {crimeData.map((area, idx) => {
  // Skip if lat/lng missing
  if (!area.lat || !area.lng) return null;

  let color = "green";
  if (area.risk === "Medium") color = "orange";
  if (area.risk === "High") color = "red";

  return (
    <Circle
      key={idx}
      center={[area.lat, area.lng]}
      radius={1000} // fixed radius
      pathOptions={{ color: color, fillColor: color, fillOpacity: 0.5 }}
    >
      <Popup>
        <b>{area.station}</b> <br />
        Cases: {area.cases} <br />
        Risk: {area.risk}
      </Popup>
    </Circle>
  );
})}

      </MapContainer>
    </div>
  );
}

export default App;
